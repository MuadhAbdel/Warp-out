
import React from 'react';
import { LoadStatus } from '../utils.js';

export const StatusBadge = ({ status }) => {
  const styles = {
    [LoadStatus.PENDING]: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    [LoadStatus.EN_ROUTE]: "bg-blue-500/10 text-blue-500 border-blue-500/20 animate-pulse",
    [LoadStatus.ARRIVED]: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    [LoadStatus.CHECKED_IN]: "bg-warp-success/10 text-warp-success border-warp-success/20",
    [LoadStatus.UNLOADED]: "bg-warp-muted/10 text-warp-muted border-warp-muted/20",
  };

  const labels = {
    [LoadStatus.PENDING]: "Preparing",
    [LoadStatus.EN_ROUTE]: "En Route",
    [LoadStatus.ARRIVED]: "Arrived at Gate",
    [LoadStatus.CHECKED_IN]: "Checked In",
    [LoadStatus.UNLOADED]: "Completed",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${styles[status] || styles[LoadStatus.PENDING]}`}>
      {labels[status] || status}
    </span>
  );
};
