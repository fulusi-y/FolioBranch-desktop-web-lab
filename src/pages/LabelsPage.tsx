import React from 'react';
import { LabelsWorkspace } from '../features/labels/LabelsWorkspace';
import type { LabelsPageProps } from '../features/labels/labelsTypes';

export const LabelsPage: React.FC<LabelsPageProps> = (props) => <LabelsWorkspace {...props} />;
