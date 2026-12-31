export const SETTING_DEFINITIONS = [
  { key: 'autoSave', label: 'Automatic saving', description: 'Save progress after every successful action.', category: 'Game' },
  { key: 'notifications', label: 'Action notifications', description: 'Show success and error messages after actions.', category: 'Interface' },
  { key: 'confirmReset', label: 'Confirm reset', description: 'Ask before deleting the current save.', category: 'Game' },
  { key: 'tutorialHints', label: 'Gameplay hints', description: 'Show guidance text on game screens.', category: 'Interface' },
  { key: 'activityFeed', label: 'Neighborhood activity feed', description: 'Show recent events and transaction history.', category: 'Interface' },
  { key: 'compactMode', label: 'Compact layout', description: 'Reduce spacing for smaller screens.', category: 'Interface' },
  { key: 'reducedMotion', label: 'Reduced motion', description: 'Disable animated transitions and movement effects.', category: 'Accessibility' },
  { key: 'colorSafeMode', label: 'Color-safe indicators', description: 'Add text and shape cues so status is never communicated by color alone.', category: 'Accessibility' },
  { key: 'largeText', label: 'Larger interface text', description: 'Increase interface text size and improve reading comfort.', category: 'Accessibility' },
  { key: 'largeTouchTargets', label: 'Larger touch controls', description: 'Use larger controls and spacing for touch input.', category: 'Accessibility' },
  { key: 'lowPerformanceMode', label: 'Performance mode', description: 'Reduce decorative effects and visual work on slower devices.', category: 'Interface' },
  { key: 'adaptiveDifficulty', label: 'Adaptive challenge', description: 'Gently adjust encounter pressure using recent offline combat outcomes.', category: 'Game' },
  { key: 'neighborhoodSimulation', label: 'Autonomous neighborhood changes', description: 'Let investor pressure and neighborhood conditions evolve when days advance.', category: 'Simulation' },
  { key: 'showRiskDetails', label: 'Show opportunity risk details', description: 'Display risk, energy costs and heat estimates on opportunity cards.', category: 'Interface' },
  { key: 'confirmHighRisk', label: 'Confirm high-risk opportunities', description: 'Ask before taking a high-risk opportunity.', category: 'Game' },
  { key: 'cheatMode', label: 'Enable cheat mode', description: 'Unlocks a separate developer-style cheat menu for this save.', category: 'Game' }
];
export const DEFAULT_SETTINGS = Object.freeze({
  autoSave: true, notifications: true, confirmReset: true, tutorialHints: true,
  activityFeed: true, compactMode: false, reducedMotion: false, colorSafeMode: false, largeText: false, largeTouchTargets: false, lowPerformanceMode: false, adaptiveDifficulty: true, neighborhoodSimulation: true, showRiskDetails: true, confirmHighRisk: false, cheatMode:false, cheats:{infiniteMoney:false,unlockAll:false,infiniteEnergy:false,infiniteStamina:false,noHeat:false,invincible:false,maxCombatStats:false}
});
