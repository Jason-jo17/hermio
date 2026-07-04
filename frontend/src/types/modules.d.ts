declare module '@clickhouse/client' {
  export function createClient(config: any): any;
}

declare module 'pg' {
  export class Client {
    constructor(config: any);
    connect(): Promise<void>;
    query(sql: string, params?: any[]): Promise<any>;
  }
  export class Pool {
    constructor(config: any);
    query(sql: string, params?: any[]): Promise<any>;
  }
}

declare module 'lucide-react' {
  import { FC, SVGProps } from 'react';
  export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: string | number;
    color?: string;
    strokeWidth?: string | number;
    className?: string;
  }
  export type Icon = FC<IconProps>;
  export const CheckCircle: Icon;
  export const AlertTriangle: Icon;
  export const XCircle: Icon;
  export const ShieldCheck: Icon;
  export const Users: Icon;
  export const TrendingUp: Icon;
  export const Zap: Icon;
  export const Plus: Icon;
  export const Search: Icon;
  export const LayoutDashboard: Icon;
  export const LineChart: Icon;
  export const FileText: Icon;
  export const Settings: Icon;
}
