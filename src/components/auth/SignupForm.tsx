import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { EyeIcon, EyeOffIcon, Loader2, MailIcon, ShieldCheckIcon } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserRole } from "@/types/database";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { normalizeWhatsApp } from "@/lib/phone";

interface SignupFormProps {
  onSubmit: (email: string, password: string, firstName: string, lastName: string, role: string, adminCode?: string, phoneNumber?: string) => Promise<any>;
  isLoading: boolean;
}

export function SignupForm({ onSubmit, isLoading }: SignupFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [role, setRole] = useState<UserRole>("family");
  const [adminCode, setAdminCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password || !firstName || !lastName || !role) {
      toast.error("Please fill in all required fields");
      return;
    }
    
    const normalizedWhatsApp = normalizeWhatsApp(whatsapp);
    if (role !== "admin" && !normalizedWhatsApp) {
      toast.error("Please enter a valid WhatsApp number, for example 868 555 1234.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    // Validate admin code if admin role is selected
    if (role === "admin" && !adminCode.trim()) {
      toast.error("Admin code is required for administrator accounts");
      return;
    }
    
    try {
      setFormSubmitted(true);
      setSubmissionStatus("submitting");
      console.log('SignupForm submitting with role:', role);
      
      // Store the registration role in localStorage for redirect handling after email verification
      localStorage.setItem('registeringAs', role);
      localStorage.setItem('registrationRole', role);
      
      // Pass the registration to the parent component
      await onSubmit(email, password, firstName, lastName, role, role === "admin" ? adminCode : undefined, normalizedWhatsApp ?? undefined);
      
      setSubmissionStatus("success");
      
    } catch (error: any) {
      console.error("Signup error:", error);
      
      // Show specific error for invalid admin code
      if (error.message && error.message.includes('Invalid admin signup code')) {
        toast.error("Invalid admin code provided. Please check your admin code and try again.");
      } else {
        toast.error(error.message || "Failed to create account. Please try again.");
      }
      
      setFormSubmitted(false);
      setSubmissionStatus("error");
    }
  };

  // If signup was successful, show a confirmation page with next steps
  if (submissionStatus === "success") {
    return (
      <div className="space-y-4 text-center py-8">
        <div className="flex justify-center">
          <div className="bg-primary-100 text-primary-800 p-4 rounded-md">
            <h3 className="font-medium text-lg">Registration Started!</h3>
            <div className="mt-2 space-y-4">
              <p>
                Your {role === "admin" ? "administrator" : role} account has been created successfully. We've sent a verification email to <strong>{email}</strong>.
              </p>
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-md text-amber-800 text-sm">
                <h4 className="font-medium mb-1 flex items-center">
                  <MailIcon className="h-4 w-4 mr-1" /> Next Steps:
                </h4>
                <ol className="list-decimal list-inside text-left space-y-1">
                  <li>Check your email inbox for a confirmation link</li>
                  <li>Click the confirmation link to verify your email</li>
                  <li>You'll be automatically redirected to your {role} dashboard</li>
                  <li>Complete your profile setup to get started</li>
                </ol>
              </div>
              <div className="bg-blue-50 border border-blue-200 p-3 rounded-md text-blue-800 text-sm">
                <p className="font-medium">Important:</p>
                <p>After clicking the verification link, you'll be automatically logged in and taken to your {role} dashboard where you can complete your profile.</p>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                If you don't see the email, please check your spam folder.
              </p>
            </div>
          </div>
        </div>
        <Button 
          className="mt-4" 
          onClick={() => {
            // Reset form state and tell the parent component to switch to login tab
            setFormSubmitted(false);
            setSubmissionStatus("idle");
            const tabsList = document.querySelector('[role="tablist"]');
            const loginTab = tabsList?.querySelector('[value="login"]') as HTMLButtonElement;
            if (loginTab) {
              loginTab.click();
            }
          }}
        >
          Go to Login
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">First Name</Label>
          <Input
            id="firstName"
            placeholder="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            disabled={isLoading || formSubmitted}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last Name</Label>
          <Input
            id="lastName"
            placeholder="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            disabled={isLoading || formSubmitted}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isLoading || formSubmitted}
          autoComplete="email"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="whatsapp">WhatsApp number</Label>
        <Input
          id="whatsapp"
          type="tel"
          placeholder="e.g. 868 555 1234"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          required={role !== "admin"}
          disabled={isLoading || formSubmitted}
          autoComplete="tel"
        />
        <p className="text-xs text-muted-foreground">We send account and care updates on WhatsApp.</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading || formSubmitted}
            autoComplete="new-password"
            minLength={6}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-full px-3"
            onClick={() => setShowPassword(!showPassword)}
            disabled={isLoading || formSubmitted}
          >
            {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Role</Label>
        <Select 
          value={role} 
          onValueChange={(value) => {
            console.log('Role selected:', value);
            setRole(value as UserRole);
            // Clear admin code when switching away from admin role
            if (value !== "admin") {
              setAdminCode("");
            }
          }}
          disabled={isLoading || formSubmitted}
        >
          <SelectTrigger id="role">
            <SelectValue placeholder="Select your role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="family">Family Member</SelectItem>
            <SelectItem value="professional">Care Professional</SelectItem>
            <SelectItem value="community">Community Member</SelectItem>
            <SelectItem value="agency">Care Agency</SelectItem>
            <SelectItem value="admin">Administrator</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Admin Code Input - Only show when admin role is selected */}
      {role === "admin" && (
        <div className="space-y-2">
          <Label htmlFor="adminCode" className="flex items-center gap-2">
            <ShieldCheckIcon className="h-4 w-4 text-red-600" />
            Admin Code
          </Label>
          <Input
            id="adminCode"
            type="password"
            placeholder="Enter admin verification code"
            value={adminCode}
            onChange={(e) => setAdminCode(e.target.value)}
            required
            disabled={isLoading || formSubmitted}
            className="border-red-200 focus:border-red-400"
          />
          <p className="text-xs text-red-600">
            A special admin code is required to create administrator accounts.
          </p>
        </div>
      )}
      
      <Button 
        type="submit" 
        className="w-full mt-6" 
        disabled={isLoading || formSubmitted}
      >
        {isLoading || formSubmitted ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating account...
          </>
        ) : (
          "Create account"
        )}
      </Button>
    </form>
  );
}
