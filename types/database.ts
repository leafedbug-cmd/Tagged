export interface Database {
  public: {
    Tables: {
      license_plates: {
        Row: {
          id: string;
          plate_number: string;
          timestamp: string;
          latitude: number | null;
          longitude: number | null;
          image_url: string | null;
          verified: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          plate_number: string;
          timestamp?: string;
          latitude?: number | null;
          longitude?: number | null;
          image_url?: string | null;
          verified?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          plate_number?: string;
          timestamp?: string;
          latitude?: number | null;
          longitude?: number | null;
          image_url?: string | null;
          verified?: boolean;
          created_at?: string;
        };
      };
    };
  };
}

export type LicensePlateRecord = Database['public']['Tables']['license_plates']['Row'];
export type LicensePlateInsert = Database['public']['Tables']['license_plates']['Insert'];
export type LicensePlateUpdate = Database['public']['Tables']['license_plates']['Update'];