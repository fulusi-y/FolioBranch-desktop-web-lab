import React from 'react';
import type { EntitlementFeatureKey } from '../../lib/gitkeep';
import { AccountProContent } from './components/AccountProContent';

interface AccountProPanelProps {
  highlightedFeature?: EntitlementFeatureKey | null;
}

/**
 * Full account & licensing page composition used by Settings.
 * Upgrade dialogs use the same section components via AccountProContent.
 */
export const AccountProPanel: React.FC<AccountProPanelProps> = ({ highlightedFeature }) => (
  <AccountProContent variant="page" highlightedFeature={highlightedFeature} />
);
