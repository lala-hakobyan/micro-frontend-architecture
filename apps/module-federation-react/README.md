# React Module Federation Micro-frontend Architecture

Fintech app starter project that follows a **React Micro-frontend Architecture** with **Rsbuild**

- [Shell](./shell): Used for routing and proxying micro-frontend paths. Uses soft navigations.
- [Market Data Platform Micro-frontend](./market-data-mfe)
- [Market Data Asset Detail Platform Micro-frontend](./market-data-details-mfe)
- [Portfolio Platform Micro-frontend](./portfolio-mfe)
- [Trading Platform Micro-frontend](./trading-mfe)


## Setup Instructions
- Allow blocked packages:
For example if you see:

```
 Ignored build scripts: @biomejs/biome@1.8.3, @swc/core@1.15.10, core-js@3.51.0, esbuild@0.25.5, esbuild@0.28.2, simple-git-hooks@2.140
 ```

Use this to fix: 
```
pnpm approve-builds @biomejs/biome @swc/core esbuild !core-js !simple-git-hooks
```