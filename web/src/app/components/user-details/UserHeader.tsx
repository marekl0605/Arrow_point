import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { Card, CardHeader, CardTitle } from '~/components/ui/card';
import { StatusBadge } from '~/components/tables/StatusBadge';
import type { User } from '~/types/user';

interface UserHeaderProps {
  userData: User;
}

export const UserHeader: React.FC<UserHeaderProps> = ({ userData }) => (
  <Card className="flex flex-col gap-8 px-1 py-1 md:min-w-0 md:flex-row">
    <CardHeader className="flex flex-1 flex-row items-center gap-8 space-y-0 overflow-visible p-4">
      <Avatar className="size-24">
        <AvatarFallback className="bg-background font-bold text-4xl text-general">
          {`${userData.firstName.charAt(0)}${userData.lastName.charAt(0)}`}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-3">
        <CardTitle className="font-bold text-2xl text-general leading-none">
          {userData.username}
        </CardTitle>
        <div className="flex items-center gap-4">
          <span className="font-normal">{`ID ${userData.id}`}</span>
          <StatusBadge statusId={userData.statusId} />
        </div>
        <span className="font-normal leading-none">{`${userData.firstName} ${userData.lastName}`}</span>
      </div>
    </CardHeader>
  </Card>
);
