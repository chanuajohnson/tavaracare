import { getInitials, familyListingLabel } from "@/lib/matching/anonymousLabels";
import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, ArrowRight, Clock, Filter, MapPinned, DollarSign, Calendar, Sparkles, CheckCircle, AlertCircle, XCircle, MessageCircle } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useTracking } from "@/hooks/useTracking";
import { toast } from "sonner";
import { useFamilyMatches } from "@/hooks/useFamilyMatches";
import { openFamilyWhatsApp } from '@/utils/whatsapp/openFamilyWhatsApp';
import { useMatchChat } from '@/components/matching/useMatchChat';
import { MatchMilestones } from '@/components/matching/MatchMilestones';
import { hoursMayNotMatch } from '@/lib/matching/milestones';
import { useContactTrial } from '@/hooks/professional/useContactTrial';
import { VideoAvailabilityToggle } from "./VideoAvailabilityToggle";
import { ProfessionalFamilyMatchModal } from "./ProfessionalFamilyMatchModal";

export const DashboardFamilyMatches = () => {
  const { user } = useAuth();
  const trial = useContactTrial(user?.id);
  const trialActive = trial.state === 'active';
  const navigate = useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [showFamilyMatchModal, setShowFamilyMatchModal] = useState(false);
  const [selectedFamily, setSelectedFamily] = useState<any>(null);
  const { trackEngagement } = useTracking();
  
  // Use the family matches hook with shift compatibility
  const { families, isLoading, dataLoaded } = useFamilyMatches(false);
  const matchChat = useMatchChat('professional');
  const [filteredFamilies, setFilteredFamilies] = useState(families);
  
  const [careTypes, setCareTypes] = useState<string[]>([]);
  const [specialNeeds, setSpecialNeeds] = useState<string[]>([]);
  const [scheduleType, setScheduleType] = useState<string>("all");
  const [maxDistance, setMaxDistance] = useState<number>(50);
  const [budgetRange, setBudgetRange] = useState<[number, number]>([0, 100]);
  const [minCompatibility, setMinCompatibility] = useState<number>(0);

  const careTypeOptions = ["Elderly Care", "Child Care", "Special Needs", "Medical Support", "Overnight Care", "Companionship", "Housekeeping"];
  
  const specialNeedsOptions = [
    "Alzheimer's", 
    "Mobility Assistance", 
    "Medication Management", 
    "Autism Care", 
    "Dementia Care", 
    "Meal Preparation",
    "Early Childhood Development",
    "Stroke Recovery",
    "Diabetes Management",
    "Parkinson's Care",
    "Physical Therapy Assistance",
    "Post-Surgery Care",
    "Hospice Support",
    "Respiratory Care"
  ];
  
  const scheduleOptions = [{
    value: "all",
    label: "Any Schedule"
  }, {
    value: "full-time",
    label: "Full-time"
  }, {
    value: "part-time",
    label: "Part-time"
  }, {
    value: "weekdays",
    label: "Weekdays"
  }, {
    value: "weekends",
    label: "Weekends"
  }, {
    value: "evenings",
    label: "Evenings"
  }, {
    value: "mornings",
    label: "Mornings"
  }, {
    value: "overnight",
    label: "Overnight"
  }];

  // Update filtered families when families data changes
  useEffect(() => {
    setFilteredFamilies(families);
  }, [families]);

  useEffect(() => {
    if (families.length === 0) return;
    const applyFilters = () => {
      let result = [...families];
      if (careTypes.length > 0) {
        result = result.filter(family => family.care_types?.some(type => careTypes.includes(type)));
      }
      if (specialNeeds.length > 0) {
        result = result.filter(family => family.special_needs?.some(need => specialNeeds.includes(need)));
      }
      if (scheduleType !== "all") {
        result = result.filter(family => family.care_schedule?.toLowerCase().includes(scheduleType.toLowerCase()));
      }
      result = result.filter(family => family.distance <= maxDistance);
      
      // Apply compatibility filter
      result = result.filter(family => (family.shift_compatibility_score || 0) >= minCompatibility);

      // Apply budget filter
      result = result.filter(family => {
        if (!family.budget_preferences) return true;
        
        const match = family.budget_preferences.match(/\$(\d+)(?:-(\d+))?/);
        if (!match) return true;
        
        const minBudget = parseInt(match[1]);
        const maxBudget = match[2] ? parseInt(match[2]) : minBudget;
        
        return (minBudget <= budgetRange[1] && maxBudget >= budgetRange[0]);
      });

      result.sort((a, b) => b.match_score - a.match_score);
      setFilteredFamilies(result);
    };
    applyFilters();
  }, [families, careTypes, specialNeeds, scheduleType, maxDistance, budgetRange, minCompatibility]);

  const handleCareTypeChange = (type: string) => {
    setCareTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const handleSpecialNeedsChange = (need: string) => {
    setSpecialNeeds(prev => prev.includes(need) ? prev.filter(n => n !== need) : [...prev, need]);
  };

  const handleChatWithFamily = (family: any) => {
    trackEngagement('chat_with_family_click', {
      family_id: family.id,
      source: 'dashboard_widget'
    });
    const label = `${getInitials(family.full_name)} · ${familyListingLabel(family.location)}`;
    matchChat.startChat(family.id, label, () => openFamilyWhatsApp(label, family.match_score, family.location));
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 60) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getCompatibilityIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="h-3 w-3" />;
    if (score >= 60) return <AlertCircle className="h-3 w-3" />;
    return <XCircle className="h-3 w-3" />;
  };

  if (!user) {
    return null;
  }

  return (
    <>
      <Card className="mb-8 border-l-4 border-l-primary">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-xl">Family Matches</CardTitle>
            <p className="text-sm text-gray-500">
              {filteredFamilies.length} families match your expertise and availability
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex items-center gap-1" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="h-4 w-4" />
              {showFilters ? "Hide Filters" : "Show Filters"}
            </Button>
            <VideoAvailabilityToggle />
          </div>
        </CardHeader>
        
        {showFilters && <CardContent className="border-b pb-4">
            <div className="space-y-4">
              <h3 className="font-medium text-sm">Care Types</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {careTypeOptions.map(type => <div key={type} className="flex items-center space-x-2">
                    <Checkbox id={`care-type-${type}`} checked={careTypes.includes(type)} onCheckedChange={() => handleCareTypeChange(type)} />
                    <Label htmlFor={`care-type-${type}`} className="text-sm">{type}</Label>
                  </div>)}
              </div>
              
              <h3 className="font-medium text-sm">Special Needs</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {specialNeedsOptions.map(need => <div key={need} className="flex items-center space-x-2">
                    <Checkbox id={`special-need-${need}`} checked={specialNeeds.includes(need)} onCheckedChange={() => handleSpecialNeedsChange(need)} />
                    <Label htmlFor={`special-need-${need}`} className="text-sm">{need}</Label>
                  </div>)}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="schedule" className="text-sm">Care Schedule</Label>
                  <Select value={scheduleType} onValueChange={setScheduleType}>
                    <SelectTrigger id="schedule">
                      <SelectValue placeholder="Select schedule" />
                    </SelectTrigger>
                    <SelectContent>
                      {scheduleOptions.map(option => <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm flex justify-between">
                    <span>Maximum Distance: {maxDistance} km</span>
                  </Label>
                  <Slider value={[maxDistance]} min={1} max={50} step={1} onValueChange={value => setMaxDistance(value[0])} />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm flex justify-between">
                    <span>Budget Range: ${budgetRange[0]}-${budgetRange[1]}/hr</span>
                  </Label>
                  <Slider 
                    value={budgetRange} 
                    min={35} 
                    max={60} 
                    step={5} 
                    onValueChange={(value) => setBudgetRange(value as [number, number])} 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm flex justify-between">
                    <span>Min Schedule Compatibility: {minCompatibility}%</span>
                  </Label>
                  <Slider 
                    value={[minCompatibility]} 
                    min={0} 
                    max={100} 
                    step={10} 
                    onValueChange={value => setMinCompatibility(value[0])} 
                  />
                </div>
              </div>
            </div>
          </CardContent>}
        
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-6">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredFamilies.length > 0 ? (
            <div className="space-y-4">
              <div className="rounded-lg border-2 border-primary bg-primary/5 p-3 space-y-2" data-testid="family-matches-unlock">
                <Button variant="link" size="sm" onClick={() => {
                  const section = document.getElementById("work-areas");
                  if (section) section.scrollIntoView({ behavior: "smooth" });
                  else navigate("/dashboard/professional#work-areas");
                }}>Review willing-to-work towns</Button>
                <p className="text-sm font-medium">These are real families on Tavara who need care now. Names and contact details stay private.</p>
                {trialActive ? (
                  <>
                    <span className="inline-block rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-primary-foreground">Your trial is active</span>
                    <p className="text-sm text-muted-foreground">Ends {new Date(trial.data!.expires_at!).toLocaleString()}. Tap Chat with Family to message a family on WhatsApp. Private records, documents and references stay private, and replies are not guaranteed.</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">Choose monthly Open profile, or request a one-time seven-day contact-only trial with manual Tavara approval. The trial lets you chat with eligible families but does not release private records, documents or references. Neither option guarantees work.</p>
                    <Button size="sm" className="h-auto whitespace-normal" onClick={() => { window.location.hash = 'open-profile'; document.getElementById('open-profile')?.scrollIntoView({ behavior: 'smooth' }); }}>Open profile or free trial</Button>
                  </>
                )}
              </div>
              {filteredFamilies.map(family => (
                <div key={family.id} className={`p-4 rounded-lg border ${family.is_premium ? 'border-amber-300' : 'border-gray-200'} relative`}>
                  {family.is_premium && <div className="absolute top-0 right-0">
                      <Badge className="bg-amber-500 text-white uppercase font-bold rounded-tl-none rounded-tr-sm rounded-br-none rounded-bl-sm px-2">
                        Premium
                      </Badge>
                    </div>}
                  
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex flex-col items-center sm:items-start sm:w-1/4">
                      <Avatar className="h-16 w-16 border-2 border-primary/20">
                        <AvatarFallback className="bg-primary-100 text-primary-800 text-xl">{getInitials(family.full_name)}</AvatarFallback>
                      </Avatar>
                      
                      <div className="mt-2 text-center sm:text-left">
                        <h3 className="font-semibold">{familyListingLabel(family.location)}</h3>
                        <div className="text-xs text-muted-foreground mt-1">
                          Family seeking care
                        </div>
                        <div className="text-xs text-gray-500 font-mono mt-1">
                          ID: {family.id?.substring(0, 8) || 'N/A'}
                        </div>
                        <div className="flex items-center justify-center sm:justify-start gap-1 text-sm text-gray-500">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{family.location}</span>
                        </div>
                        <div className="mt-1 bg-primary-50 rounded px-2 py-1 text-center">
                          <span className="text-sm font-medium text-primary-700">{family.match_score}% Match</span>
                        </div>
                        
                        {/* Schedule Compatibility Indicator */}
                        {family.shift_compatibility_score !== undefined && (
                          <div className={`mt-1 rounded px-2 py-1 text-center border ${getCompatibilityColor(family.shift_compatibility_score)}`}>
                            <span className="text-xs font-medium flex items-center justify-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {family.shift_compatibility_score}% Schedule
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="sm:w-2/4 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-gray-500" />
                          <span>{family.care_schedule}</span>
                        </div>
                        <span className="text-gray-300">|</span>
                        <div className="flex items-center gap-1">
                          <MapPinned className="h-3.5 w-3.5 text-gray-500" />
                          <span>{family.distance.toFixed(1)} km away</span>
                        </div>
                        <span className="text-gray-300">|</span>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3.5 w-3.5 text-gray-500" />
                          <span>{family.budget_preferences || 'Budget not specified'}</span>
                        </div>
                      </div>
                      
                      {hoursMayNotMatch(family.shift_compatibility_score) && (
                        <div role="alert" className="flex items-start gap-1 rounded border border-amber-300 bg-amber-50 p-2 text-sm text-amber-800">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>Hours may not match yours. Check this family's care hours before you chat.</span>
                        </div>
                      )}
                      {/* Schedule Overlap Details */}
                      {family.schedule_overlap_details && (
                        <div className="text-sm">
                          <span className="font-medium block mb-1">Schedule Overlap:</span>
                          <div className="flex items-center gap-1">
                            <span className="text-xs">{getCompatibilityIcon(family.shift_compatibility_score || 0)}</span>
                            <span className="text-gray-600">{family.schedule_overlap_details}</span>
                          </div>
                        </div>
                      )}
                      
                      <div className="text-sm">
                        <span className="font-medium block mb-1">Care Needs:</span>
                        <div className="flex flex-wrap gap-1">
                          {family.care_types?.map((type, i) => <Badge key={i} variant="outline" className="bg-gray-50">
                              {type}
                            </Badge>)}
                        </div>
                      </div>
                      
                      {family.special_needs && family.special_needs.length > 0 && <div className="text-sm">
                          <span className="font-medium block mb-1">Special Needs:</span>
                          <div className="flex flex-wrap gap-1">
                            {family.special_needs?.map((need, i) => <Badge key={i} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                {need}
                              </Badge>)}
                          </div>
                        </div>}
                      
                      {/* Match Explanation */}
                      {family.match_explanation && (
                        <div className="text-sm p-2 bg-blue-50 rounded border border-blue-200">
                          <span className="text-blue-700 flex items-center gap-1">
                            <Sparkles className="h-3 w-3" />
                            {family.match_explanation}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="sm:w-1/4 flex flex-col justify-center space-y-3">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star 
                            key={star}
                            className="h-4 w-4 text-amber-400"
                          />
                        ))}
                      </div>
                      
                      <Button 
                        variant="default" 
                        className="w-full flex items-center gap-2" 
                        onClick={() => handleChatWithFamily(family)}
                      >
                        <MessageCircle className="h-4 w-4" />
                        Chat with Family
                      </Button>
                      {family.id && <MatchMilestones otherId={family.id} />}
                    </div>
                  </div>
                </div>
              ))}
              
              <Button 
                variant="outline" 
                className="w-full mt-2" 
                onClick={() => {
                  trackEngagement('view_family_match_modal_click', {
                    source: 'dashboard_widget'
                  });
                  setShowFamilyMatchModal(true);
                }}
              >
                View All Family Matches
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="text-center py-6">
              <Sparkles className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground mb-2 font-medium">No families available right now</p>
              <p className="text-sm text-muted-foreground mb-4">
                Check back soon or browse urgent family requests.
              </p>
              <Button onClick={() => navigate('/urgent-families')} variant="outline">
                Browse Urgent Families
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {matchChat.dialog}

      {/* Professional Family Match Modal */}
      <ProfessionalFamilyMatchModal
        open={showFamilyMatchModal}
        onOpenChange={setShowFamilyMatchModal}
        onChatWithFamily={(family) => {
          setSelectedFamily(family);
          setShowChatModal(true);
        }}
      />
    </>
  );
};
