namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }
  interface Element { }
}

namespace React {
  type ReactNode = any;
  type ReactElement = any;
  type FC<P = {}> = any;
}

declare var global: any;

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: 'development' | 'production' | 'test';
    [key: string]: string | undefined;
  }
}
