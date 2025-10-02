import { Card, CardContent } from '~/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '~/components/ui/tabs';

// Components
export const UserTabs = () => (
  <Tabs defaultValue="account">
    <TabsList className="h-10 p-1">
      <TabsTrigger className="h-8 min-w-[225px] cursor-pointer px-3 py-1" value="account">
        Rithmic User Account
      </TabsTrigger>
      <TabsTrigger className="h-8 min-w-[225px] cursor-pointer px-3 py-1" value="information">
        Account Information
      </TabsTrigger>
      <TabsTrigger className="h-8 min-w-[225px] cursor-pointer px-3 py-1" value="audittrail">
        Audit Trail
      </TabsTrigger>
    </TabsList>
    <TabsContent value="account">
      <Card className="flex flex-col">
        <CardContent>
          <div className="text-muted-foreground">
            This section contains information about the user's Rithmic account.
          </div>
        </CardContent>
      </Card>
    </TabsContent>
    <TabsContent value="information">
      <Card className="flex flex-col">
        <CardContent>
          <div className="text-muted-foreground">
            This section contains additional information about the user's account.
          </div>
        </CardContent>
      </Card>
    </TabsContent>
    <TabsContent value="audittrail">
      <Card className="flex flex-col">
        <CardContent>
          <div className="text-muted-foreground">
            This section contains the audit trail for the user's account.
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  </Tabs>
);
