export interface System {
  id: number;
  name: string;
  uri: string;
  description?: string | null;
}

export interface ProviderAdminAccount {
  id: number;
  systemId: System['id'];
  fcmId: string;
  ibId: string;
  userId: string;
  password: string;
  description?: string | null;
  status: boolean;
  connectionStatus: string;
}
