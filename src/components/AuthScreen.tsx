import { useState } from "react";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card } from "./ui/card";
import { motion } from "motion/react";
import checklyLogo from "figma:asset/ca4b8c87a15e5029d7951692e1d010903313ef92.png";

interface AuthScreenProps {
  onAuthSuccess: (accessToken: string, userName: string) => void;
}

export function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  return (
    <div className="min-h-screen bg-[var(--checkly-gray-50)] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center mb-6"
          >
            <img src={checklyLogo} alt="TF ToDo Logo" className="h-32 w-auto" />
          </motion.div>
          <h1 className="text-[var(--checkly-gray-900)]">
            TF ToDo
          </h1>
        </div>

        {/* Auth Card */}
        <Card className="p-6 bg-white border border-[var(--checkly-gray-200)] shadow-lg" {...({ cardName: "Auth" } as any)}>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "login" | "register")}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="register">Sign Up</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <LoginForm onSuccess={onAuthSuccess} />
            </TabsContent>
            <TabsContent value="register">
              <RegisterForm
                onSuccess={onAuthSuccess}
                onSwitchToLogin={() => setActiveTab("login")}
              />
            </TabsContent>
          </Tabs>
        </Card>

        {/* Footer */}
        <p className="text-center mt-6 text-[var(--checkly-gray-600)]">
          Demo app for prototyping purposes
        </p>
      </motion.div>
    </div>
  );
}
