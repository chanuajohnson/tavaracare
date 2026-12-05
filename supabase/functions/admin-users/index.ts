
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { removeUserUploads } from "./deleteUserUploads.ts";
import { requireAdmin, requireDeletableTarget } from "./deletePermissions.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, x-client-env, x-app-version, apikey, content-type",
};

const url = Deno.env.get("SUPABASE_URL") ?? "";
const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SERVICE_ROLE_KEY") ?? "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supa = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
    const admin = createClient(url, service);

    let body: any = {};
    try { body = await req.json(); } catch { /* no body */ }

    const action = (body.action ?? new URL(req.url).searchParams.get("action")) ?? "";
    if (!action) throw new Error("Missing 'action'");

    const { data: userData, error: userErr } = await supa.auth.getUser();
    if (userErr || !userData?.user) throw new Error("Unauthenticated");

    // Privileges come from protected roles, never editable signup metadata.
    const { data: role, error: roleError } = await admin.from("user_roles")
      .select("role").eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
    requireAdmin(role, roleError);

    if (action === "delete-user") {
      const user_id = body.user_id ?? new URL(req.url).searchParams.get("user_id");
      if (typeof user_id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user_id)) throw new Error("Invalid user ID");
      const { data: targetRole, error: targetRoleError } = await admin.from("user_roles")
        .select("role").eq("user_id", user_id).eq("role", "admin").maybeSingle();
      if (targetRoleError) throw targetRoleError;
      requireDeletableTarget(userData.user.id, user_id, targetRole);

      // Supabase Auth refuses hard deletion while the user still owns Storage objects.
      await removeUserUploads(admin, user_id);

      console.log(`Admin ${userData.user.id} deleting user ${user_id}`);

      // Stop on dependency errors; never silently remove the profile after a failed cleanup.
      const del = async (table: string, filter: () => any) => {
        const { error } = await filter();
        if (error) throw new Error(`Could not remove linked ${table} records: ${error.message}`);
      };

      // Non-cascading Auth dependencies must be cleared before deleting the login account.
      for (const table of ["user_events", "registration_progress", "user_subscriptions", "professional_locations", "user_journey", "feature_interest_tracking", "cta_engagement_tracking", "journey_analytics", "support_requests", "user_feedback", "whatsapp_api_consent"]) {
        await del(table, () => admin.from(table).delete().eq("user_id", user_id));
      }
      for (const [table, column] of [["professional_documents", "verified_by"], ["professional_references", "verified_by"], ["professional_screening", "created_by"], ["daily_care_log_feedback", "acknowledged_by"], ["work_logs", "submitted_by_user_id"], ["whatsapp_api_message_delivery", "sent_by"], ["whatsapp_api_templates", "created_by"], ["journey_steps", "created_by"]]) {
        await del(table, () => admin.from(table).update({ [column]: null }).eq(column, user_id));
      }
      await del("whatsapp_api_care_notes", () => admin.from("whatsapp_api_care_notes").delete().or(`family_id.eq.${user_id},caregiver_id.eq.${user_id}`));
      await del("grocery_shares", () => admin.from("grocery_shares").delete().eq("shared_by", user_id));
      await del("grocery_lists", () => admin.from("grocery_lists").delete().or(`user_id.eq.${user_id},created_by.eq.${user_id}`));
      await del("admin_availability_slots", () => admin.from("admin_availability_slots").delete().eq("admin_id", user_id));

      // 1. Chat messages (via session IDs)
      const { data: cgSessions } = await admin.from('caregiver_chat_sessions')
        .select('id')
        .or(`family_user_id.eq.${user_id},caregiver_id.eq.${user_id}`);
      const cgSessionIds = (cgSessions || []).map((s: any) => s.id);
      if (cgSessionIds.length > 0) {
        await del('caregiver_chat_messages', () =>
          admin.from('caregiver_chat_messages').delete().in('session_id', cgSessionIds));
      }

      // 2. Chat sessions
      await del('caregiver_chat_sessions', () =>
        admin.from('caregiver_chat_sessions').delete().or(`family_user_id.eq.${user_id},caregiver_id.eq.${user_id}`));

      // 3. Notifications
      await del('caregiver_notifications', () =>
        admin.from('caregiver_notifications').delete().eq('caregiver_id', user_id));

      // 4. Chat requests
      await del('caregiver_chat_requests', () =>
        admin.from('caregiver_chat_requests').delete().or(`family_user_id.eq.${user_id},caregiver_id.eq.${user_id}`));

      // 5. Assignments
      await del('automatic_assignments', () =>
        admin.from('automatic_assignments').delete().or(`family_user_id.eq.${user_id},caregiver_id.eq.${user_id}`));
      await del('admin_match_interventions', () =>
        admin.from('admin_match_interventions').delete().or(`admin_id.eq.${user_id},family_user_id.eq.${user_id},caregiver_id.eq.${user_id}`));
      await del('caregiver_assignments', () =>
        admin.from('caregiver_assignments').delete().or(`family_user_id.eq.${user_id},caregiver_id.eq.${user_id}`));

      // 6. Care team
      await del('care_team_members', () =>
        admin.from('care_team_members').delete().or(`family_id.eq.${user_id},caregiver_id.eq.${user_id}`));

      // 7. Admin communications
      await del('admin_communications', () =>
        admin.from('admin_communications').delete().or(`admin_id.eq.${user_id},target_user_id.eq.${user_id}`));

      // 8. Care data
      await del('care_needs_family', () =>
        admin.from('care_needs_family').delete().eq('profile_id', user_id));
      await del('care_recipient_profiles', () =>
        admin.from('care_recipient_profiles').delete().eq('user_id', user_id));

      // 9. Bookings & journey
      await del('visit_bookings', () =>
        admin.from('visit_bookings').delete().eq('user_id', user_id));
      await del('user_journey_progress', () =>
        admin.from('user_journey_progress').delete().eq('user_id', user_id));

      // 10. Chatbot data
      const { data: convos } = await admin.from('chatbot_conversations')
        .select('id').eq('user_id', user_id);
      const convoIds = (convos || []).map((c: any) => c.id);
      if (convoIds.length > 0) {
        await del('chatbot_messages', () =>
          admin.from('chatbot_messages').delete().in('conversation_id', convoIds));
      }
      await del('chatbot_conversations', () =>
        admin.from('chatbot_conversations').delete().eq('user_id', user_id));
      await del('chatbot_progress', () =>
        admin.from('chatbot_progress').delete().eq('user_id', user_id));
      await del('chatbot_responses', () =>
        admin.from('chatbot_responses').delete().eq('user_id', user_id));

      // 11. Misc
      await del('assistant_nudges', () =>
        admin.from('assistant_nudges').delete().eq('user_id', user_id));
      await del('professional_documents', () =>
        admin.from('professional_documents').delete().eq('user_id', user_id));
      await del('payment_transactions', () =>
        admin.from('payment_transactions').delete().eq('user_id', user_id));

      // Keep the profile until Auth succeeds; its existing FK cascades on Auth deletion.
      // 13. Auth user
      const { error: authDeleteError } = await admin.auth.admin.deleteUser(user_id);
      if (authDeleteError) {
        console.error('Error deleting auth user:', authDeleteError);
        throw authDeleteError;
      }

      console.log(`Successfully deleted user ${user_id}`);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...cors, "content-type": "application/json" },
      });
    }

    if (action === "list-users") {
      const { data: users, error } = await admin.auth.admin.listUsers();
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true, users }), {
        headers: { ...cors, "content-type": "application/json" },
      });
    }

    if (action === "auth-history") {
      const user_id = body.user_id ?? new URL(req.url).searchParams.get("user_id");
      if (!user_id) throw new Error("Missing 'user_id'");

      const { data: events, error: historyError } = await supa.rpc(
        'admin_get_user_auth_history',
        { target_user_id: user_id },
      );
      if (historyError) throw historyError;

      return new Response(JSON.stringify({ ok: true, events }), {
        headers: { ...cors, "content-type": "application/json" },
      });
    }

    throw new Error(`Unknown action '${action}'`);
  } catch (err) {
    console.error('Admin users function error:', err);
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 400, headers: { ...cors, "content-type": "application/json" } },
    );
  }
});
