/**
 * Service methods the renderer may call over IPC: exactly the ones src/renderer uses (tests/ipc.test.ts checks this).
 * Internal, migration and settings-store helpers are not exposed. Add a method here when the renderer starts calling it.
 */
export const RENDERER_METHODS: readonly string[] = [
  'addActivity', 'setMakeupLevel', 'getRecommendationSettings', 'updateRecommendationSettings', 'setReplaceAfter', 'setLookToday', 'selectProduct', 'restoreSelection', 'restartSelection', 'recommendations', 'compareProducts', 'addCustomProduct', 'aesthetic', 'presetSetupFill', 'previewAestheticSwitch', 'resetAestheticSection', 'restoreAestheticOverrides', 'setAesthetic', 'addFood', 'addGoal', 'addGoalValue', 'addMeasurement', 'addMetric', 'addTrack', 'allergenOptions',
  'applyFloorSuggestion', 'applySetup', 'bodyHair', 'deleteBurn', 'deleteEntry', 'deleteFood', 'deleteGoal', 'deleteItem',
  'deleteLook', 'deleteMeasurement', 'deleteMetric', 'deletePiece', 'entryHowTo', 'estimateTarget', 'foodSuggestions',
  'getAppearance', 'acknowledgeSafetyNotes', 'saveGameRound', 'setGamePrefs', 'setGameEnabled', 'getGames', 'getDay', 'getNutritionSettings', 'getProfile', 'getProgramme', 'getProgressionSettings',
  'getScheduleSettings', 'goalTemplates', 'goalsOverview', 'hairGoal', 'hairPresets', 'history', 'insights',
  'isSetupDone', 'listEntries', 'listItems', 'listMeasurements', 'listPhotos', 'listTracks', 'logCompletion',
  'logMetric', 'logMetricByName', 'moveUnit', 'photoAreas', 'photoComparisons', 'previewQuestionnaire', 'regenerate',
  'removeFromPlan', 'replaceInPlan', 'reshuffleOutfit', 'saveEntry', 'saveItem', 'saveLook', 'savePiece',
  'saveProfile', 'setAllergies', 'setBodyHairArea', 'setBodyHairPreset', 'setBodyHairView', 'stepBodyHairInterval', 'tickBodyHairArea', 'setAppearance', 'setEntryLog', 'setGoalStatus', 'setHairPreset', 'setItemAvailable',
  'setPhotoTags', 'setupQuestions', 'today', 'toggleCheck', 'toggleMilestone', 'undoTrackDay', 'updateGoalTarget',
  'updateNutritionSettings', 'updateProgressionSettings', 'updateScheduleSettings', 'updateTrack',
  'userLibraryStatus', 'validateSetup', 'wardrobeOverview', 'wearLook', 'weekPlan', 'weekly',
];
