import React, { createContext, useContext } from 'react';

export type AssetUrlMode = 'app' | 'raw';

export const AssetUrlModeContext = createContext<AssetUrlMode>('app');

export const AssetUrlModeProvider: React.FC<{
  mode: AssetUrlMode;
  children: React.ReactNode;
}> = ({ mode, children }) => (
  <AssetUrlModeContext.Provider value={mode}>
    {children}
  </AssetUrlModeContext.Provider>
);

export function useAssetUrlMode(): AssetUrlMode {
  return useContext(AssetUrlModeContext);
}
