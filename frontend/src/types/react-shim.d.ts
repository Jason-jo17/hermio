declare module 'react' {
  export type ReactNode = any;
  export type ReactElement<P = any, T = any> = any;
  export type FC<P = {}> = (props: P) => ReactElement | null;
  export type ComponentType<P = {}> = any;
  
  export function useState<T>(initialState: T | (() => T)): [T, (newState: T | ((prev: T) => T)) => void];
  export function useEffect(effect: () => void | (() => void), deps?: any[]): void;
  export function useMemo<T>(factory: () => T, deps?: any[]): T;
  export function useCallback<T extends (...args: any[]) => any>(callback: T, deps?: any[]): T;
  export function useRef<T>(initialValue: T): { current: T };
  export function createContext<T>(defaultValue: T): any;
  export function useContext<T>(context: any): T;
  export function forwardRef<T, P = {}>(render: (props: P, ref: any) => ReactElement | null): any;
  
  export interface FormEvent<T = any> { preventDefault(): void; target: T }
  export interface ChangeEvent<T = any> { target: T }
  export interface ButtonHTMLAttributes<T> { [key: string]: any }
  export interface HTMLAttributes<T> { [key: string]: any }
}

declare module 'next' {
  export type Metadata = any;
  export type NextConfig = any;
}

declare module 'next/link' {
  const Link: any;
  export default Link;
}

declare module 'next/navigation' {
  export function useRouter(): any;
  export function usePathname(): string;
  export function useSearchParams(): any;
}

declare module 'framer-motion' {
  export const motion: any;
  export const AnimatePresence: any;
}

declare module 'recharts' {
  export const ResponsiveContainer: any;
  export const LineChart: any;
  export const Line: any;
  export const XAxis: any;
  export const YAxis: any;
  export const CartesianGrid: any;
  export const Tooltip: any;
  export const Legend: any;
  export const Area: any;
  export const AreaChart: any;
}

declare module '@tanstack/react-query' {
  export function useQuery(options: any): any;
  export function useMutation(options: any): any;
  export function useQueryClient(): any;
  export class QueryClient { }
  export function QueryClientProvider(props: any): any;
}

declare module 'zustand' {
  export function create<T>(config: any): any;
}

declare module 'zod' {
  export const z: any;
}

declare module 'next/server' {
  export class NextResponse {
    static json(body: any, init?: any): any;
  }
}

declare module 'next/font/google' {
  export function Inter(options: any): any;
}

declare module '@radix-ui/react-slot' {
  export const Slot: any;
}

declare module 'class-variance-authority' {
  export function cva(base: string, options?: any): any;
  export type VariantProps<T> = any;
}

declare module 'clsx' {
  export type ClassValue = any;
  export function clsx(...inputs: ClassValue[]): string;
  export default clsx;
}

declare module 'tailwind-merge' {
  export function twMerge(...inputs: any[]): string;
}

declare module 'ai' {
  export function generateText(options: any): Promise<any>;
  export function streamText(options: any): any;
  export const Output: any;
}

declare module '@ai-sdk/anthropic' {
  export function anthropic(model: string): any;
}

declare module '@prisma/client' {
  export class PrismaClient {
    constructor(options?: any);
    [key: string]: any;
  }
}
