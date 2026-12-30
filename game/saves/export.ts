/**
 * Run summary export utilities
 */

import * as FileSystem from 'expo-file-system';
import { RunSummary } from '../types';

export async function exportRunSummaryJSON(summary: RunSummary): Promise<string> {
  try {
    const filename = `run-${summary.timestamp}.json`;
    const filepath = `${FileSystem.documentDirectory}runs/${filename}`;

    // Ensure directory exists
    await FileSystem.makeDirectoryAsync(`${FileSystem.documentDirectory}runs/`, {
      intermediates: true,
    });

    // Write JSON
    await FileSystem.writeAsStringAsync(filepath, JSON.stringify(summary, null, 2));

    return filepath;
  } catch (error) {
    console.error('Failed to export run summary:', error);
    throw error;
  }
}

export async function exportRunSummaryPNG(summary: RunSummary): Promise<string> {
  // TODO: Implement PNG generation using Skia
  // This would render a share card with stats and save as image
  throw new Error('PNG export not yet implemented');
}

export async function shareRunSummary(summary: RunSummary): Promise<void> {
  try {
    const jsonPath = await exportRunSummaryJSON(summary);
    console.log('Run summary saved to:', jsonPath);
    // TODO: Integrate with Share API when needed
  } catch (error) {
    console.error('Failed to share run summary:', error);
  }
}

