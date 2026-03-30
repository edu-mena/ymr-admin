import { DashboardLayout } from "@/components/DashboardLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

const roles = [
  { name: "Admin", permissions: ["Full Access"], color: "bg-destructive/10 text-destructive" },
  { name: "Manager", permissions: ["Users", "Orders", "RFQs", "Products"], color: "bg-primary/10 text-primary" },
  { name: "Buyer", permissions: ["Orders", "RFQs", "Messages"], color: "bg-accent/10 text-accent" },
  { name: "Supplier", permissions: ["Products", "RFQs", "Messages"], color: "bg-warning/10 text-warning" },
];

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your admin profile and system settings.</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="general">General</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <div className="dashboard-card max-w-2xl space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-xl font-bold text-primary-foreground">AD</div>
              <div>
                <h3 className="font-semibold">Admin User</h3>
                <p className="text-sm text-muted-foreground">admin@hub.io</p>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label>First Name</Label><Input defaultValue="Admin" /></div>
              <div><Label>Last Name</Label><Input defaultValue="User" /></div>
              <div><Label>Email</Label><Input defaultValue="admin@hub.io" /></div>
              <div><Label>Phone</Label><Input defaultValue="+1 555-0100" /></div>
            </div>
            <Button>Save Changes</Button>
          </div>
        </TabsContent>

        <TabsContent value="roles" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
            {roles.map((role) => (
              <div key={role.name} className="dashboard-card">
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-sm font-semibold px-3 py-1 rounded-full ${role.color}`}>{role.name}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">Permissions:</p>
                <div className="flex flex-wrap gap-1.5">
                  {role.permissions.map((p) => (
                    <span key={p} className="text-xs bg-muted px-2.5 py-1 rounded-full">{p}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="email" className="mt-6">
          <div className="dashboard-card max-w-2xl space-y-4">
            <h3 className="font-heading font-semibold">Email Notifications</h3>
            <div className="space-y-4">
              {["New orders", "RFQ submissions", "User registrations", "Low stock alerts", "Monthly reports"].map((item) => (
                <div key={item} className="flex items-center justify-between">
                  <Label>{item}</Label>
                  <Switch defaultChecked />
                </div>
              ))}
            </div>
            <Separator />
            <div>
              <Label>SMTP Server</Label>
              <Input defaultValue="smtp.example.com" className="mt-1" />
            </div>
            <Button>Save Email Settings</Button>
          </div>
        </TabsContent>

        <TabsContent value="general" className="mt-6">
          <div className="dashboard-card max-w-2xl space-y-4">
            <h3 className="font-heading font-semibold">General Settings</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label>Platform Name</Label><Input defaultValue="AdminHub" /></div>
              <div><Label>Default Currency</Label><Input defaultValue="USD" /></div>
              <div><Label>Timezone</Label><Input defaultValue="UTC-5 (EST)" /></div>
              <div><Label>Language</Label><Input defaultValue="English" /></div>
            </div>
            <Separator />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Maintenance Mode</Label>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <Label>Enable Registration</Label>
                <Switch defaultChecked />
              </div>
            </div>
            <Button>Save Settings</Button>
          </div>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
