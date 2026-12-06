import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { primaryCareLocation } from '../_shared/careLocation.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-app-version, x-client-env',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: 'family' | 'professional'
          available_for_matching: boolean
        }
      }
      caregiver_assignments: {
        Insert: {
          family_user_id: string
          caregiver_id: string
          assignment_type: 'automatic' | 'manual' | 'care_team'
          match_score: number
          match_explanation?: string
          status: string
          is_active: boolean
        }
      }
    }
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  // Track request-scoped data for error reporting
  let requestFamilyUserId: string | undefined;

  try {
    console.log('=== AUTOMATIC CAREGIVER ASSIGNMENT FUNCTION STARTED ===')
    console.log('Request method:', req.method)
    
    // Enhanced logging for debugging
    console.log('[auto-assign] method:', req.method);
    console.log('[auto-assign] hdr: ct=%s cl=%s',
      req.headers.get('content-type'),
      req.headers.get('content-length')
    );

    // Safe JSON parsing to prevent crashes on empty bodies
    const safeParseJson = async (request: Request) => {
      try {
        const raw = await request.text();
        console.log('[auto-assign] raw.len=', raw.length);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    };

    const body = await safeParseJson(req);
    const url = new URL(req.url);
    
    // Parameter resolution priority: body first, then query params
    const familyUserId =
      body.familyUserId ??
      body.family_user_id ??
      url.searchParams.get('family_user_id') ??
      url.searchParams.get('familyUserId') ??
      undefined;

    console.log('[auto-assign] derived familyUserId=', familyUserId);
    
    const supabaseClient = createClient<Database>(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    console.log('Supabase client created successfully')
    requestFamilyUserId = familyUserId

    if (!familyUserId) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'familyUserId is required',
          acceptedKeys: ['familyUserId', 'family_user_id'],
          receivedKeys: Object.keys(body),
          queryParams: Object.fromEntries(url.searchParams.entries()),
          headers: Object.fromEntries(req.headers.entries())
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('=== Processing automatic assignment for family user:', familyUserId, '===')

    // Verify family user exists first
    console.log('Verifying family user exists...')
    const { data: familyUser, error: familyUserError } = await supabaseClient
      .from('profiles')
      .select('id, full_name, role, location, address, care_types')
      .eq('id', familyUserId)
      .eq('role', 'family')
      .single()

    if (familyUserError || !familyUser) {
      console.error('Family user not found or error:', familyUserError)
      return new Response(
        JSON.stringify({ success: false, message: 'Family user not found or not valid family role' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Care takes place at the assessment address, which can differ from the contact's home.
    // Preserve ranking weights and existing assignments; only correct the geographical input.
    const { data: careAssessment, error: careLocationError } = await (supabaseClient as any)
      .from('care_needs_family')
      .select('care_location')
      .eq('profile_id', familyUserId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (careLocationError) throw careLocationError;
    const careLocation = primaryCareLocation(careAssessment?.care_location, familyUser.location, familyUser.address);

    // Get ALL available professional caregivers (ranking happens below)
    console.log('Fetching available professional caregivers...')
    const { data: caregivers, error: caregiversError } = await supabaseClient
      .from('profiles')
      .select('id, full_name, professional_type, years_of_experience, care_types, available_for_matching, address')
      .eq('role', 'professional')
      .eq('available_for_matching', true)

    console.log('Caregivers query result:', { count: caregivers?.length, error: caregiversError })
    console.log('Available caregivers:', caregivers)

    if (caregiversError) {
      console.error('Error fetching caregivers:', caregiversError)
      throw caregiversError
    }

    if (!caregivers || caregivers.length === 0) {
      console.log('No available caregivers found')
      return new Response(
        JSON.stringify({ success: false, message: 'No available caregivers found' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check if user already has assignments
    console.log('Checking for existing assignments...')
    const { data: existingAssignments, error: assignmentError } = await supabaseClient
      .from('caregiver_assignments')
      .select('id, assignment_type, caregiver_id, match_score')
      .eq('family_user_id', familyUserId)
      .eq('is_active', true)

    console.log('Existing assignments check result:', { 
      count: existingAssignments?.length, 
      assignments: existingAssignments,
      error: assignmentError 
    })

    if (assignmentError) {
      console.error('Error checking existing assignments:', assignmentError)
      throw assignmentError
    }

    if (existingAssignments && existingAssignments.length > 0) {
      console.log('User already has', existingAssignments.length, 'active assignments')
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'User already has assignments', 
          assignmentCount: existingAssignments.length,
          assignments: existingAssignments
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // ---- Location + care-needs ranking -------------------------------------
    // Trinidad & Tobago regional grouping: caregivers in the same town score
    // highest, same region next, everything else falls back to care-needs only.
    const REGIONS: Record<string, string[]> = {
      south: ['palmiste', 'san fernando', 'vistabella', 'marabella', 'gasparillo', 'princes town', 'princess town', 'debe', 'penal', 'siparia', 'point fortin', 'la romaine', 'cocoyea', 'ste madeleine', 'fyzabad', 'manahambre'],
      central: ['chaguanas', 'couva', 'freeport', 'california', 'claxton bay', 'cunupia', 'longdenville', 'charlieville', 'mc bean', 'preysal', 'gran couva', 'caroni', 'calcutta', 'chase village', 'edinburgh'],
      east: ['arima', 'd\'abadie', 'dabadie', 'sangre grande', 'tunapuna', 'trincity', 'piarco', 'arouca', 'valsayn', 'st augustine', 'curepe', 'san juan', 'tacarigua', 'malabar', 'la horquetta', 'wallerfield'],
      north: ['port of spain', 'woodbrook', 'maraval', 'diego martin', 'diamond vale', 'petit valley', 'st james', 'westmoorings', 'cascade', 'st ann', 'belmont', 'laventille', 'carenage', 'glencoe', 'chaguaramas'],
      tobago: ['tobago', 'scarborough', 'crown point', 'roxborough', 'canaan', 'bon accord'],
    }

    const normalize = (value?: string | null) =>
      (value || '').toLowerCase().replace(/[^a-z\s']/g, ' ').replace(/\s+/g, ' ').trim()

    const townsIn = (address?: string | null) => {
      const text = normalize(address)
      if (!text) return [] as string[]
      const hits: string[] = []
      for (const towns of Object.values(REGIONS)) {
        for (const town of towns) if (text.includes(town)) hits.push(town)
      }
      return hits
    }

    const regionOf = (address?: string | null) => {
      const text = normalize(address)
      if (!text) return null
      for (const [region, towns] of Object.entries(REGIONS)) {
        if (towns.some((town) => text.includes(town))) return region
      }
      return null
    }

    const familyTowns = townsIn(careLocation)
    const familyRegion = regionOf(careLocation)
    const familyCareTypes: string[] = Array.isArray(familyUser.care_types) ? familyUser.care_types : []

    const ranked = caregivers
      .map((caregiver: any) => {
        const caregiverTowns = townsIn(caregiver.address)
        const caregiverRegion = regionOf(caregiver.address)
        const caregiverCareTypes: string[] = Array.isArray(caregiver.care_types) ? caregiver.care_types : []

        // Location component (max 40)
        let locationScore = 0
        let locationReason = 'location unknown'
        if (familyTowns.length && caregiverTowns.some((town) => familyTowns.includes(town))) {
          locationScore = 40
          locationReason = `same area (${caregiverTowns[0]})`
        } else if (familyRegion && caregiverRegion === familyRegion) {
          locationScore = 28
          locationReason = `same region (${familyRegion})`
        } else if (familyRegion && caregiverRegion) {
          locationScore = 8
          locationReason = `different region (${caregiverRegion})`
        } else {
          locationScore = 14
        }

        // Care-needs overlap component (max 40)
        let careScore = 20
        let careReason = 'care needs not specified'
        if (familyCareTypes.length && caregiverCareTypes.length) {
          const overlap = familyCareTypes.filter((type) => caregiverCareTypes.includes(type))
          careScore = Math.round((overlap.length / familyCareTypes.length) * 40)
          careReason = `${overlap.length} of ${familyCareTypes.length} care needs covered`
        }

        // Experience component (max 20)
        const years = parseInt(String(caregiver.years_of_experience || '').replace(/[^0-9]/g, ''), 10)
        const experienceScore = Number.isFinite(years) ? Math.min(years * 4, 20) : 8

        const total = Math.max(40, Math.min(99, locationScore + careScore + experienceScore))
        return {
          caregiver,
          total,
          explanation: `Matched on ${locationReason}, ${careReason}`,
        }
      })
      .sort((a, b) => b.total - a.total)

    console.log('Ranked caregivers:', ranked.map((r) => ({ name: r.caregiver.full_name, score: r.total, why: r.explanation })))

    // Create automatic assignments for top 3 ranked caregivers
    const assignmentsToCreate = ranked.slice(0, 3).map((entry, index) => {
      const assignment = {
        family_user_id: familyUserId,
        caregiver_id: entry.caregiver.id,
        assignment_type: 'automatic' as const,
        match_score: entry.total,
        match_explanation: `${entry.explanation} (rank ${index + 1})`,
        status: 'active',
        is_active: true
      }
      console.log(`Assignment ${index + 1}:`, assignment)
      return assignment
    })

    console.log('Assignments to create:', assignmentsToCreate)

    const { data: createdAssignments, error: createError } = await supabaseClient
      .from('caregiver_assignments')
      .insert(assignmentsToCreate)
      .select()

    console.log('Assignment creation result:', { createdAssignments, createError })

    if (createError) {
      console.error('Error creating assignments:', createError)
      throw createError
    }

    console.log('Successfully created', createdAssignments?.length || 0, 'automatic assignments')

    console.log('=== AUTOMATIC ASSIGNMENT FUNCTION COMPLETED SUCCESSFULLY ===')
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Created ${createdAssignments?.length || 0} automatic assignments`,
        assignments: createdAssignments,
        familyUserId: familyUserId,
        timestamp: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('=== AUTOMATIC ASSIGNMENT FUNCTION ERROR ===')
    console.error('Error details:', error)
    console.error('Error stack:', error.stack)
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: (error as Error)?.message ?? String(error),
        timestamp: new Date().toISOString(),
        familyUserId: requestFamilyUserId || 'unknown'
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})