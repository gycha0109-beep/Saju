/** Product meaning integration only. Does not grant official issue or commerce authority. */
export {
  EXPERT_DOMAIN_REGISTRY,
  expertProductChapterRegistry,
  prepareExpertReading,
  prepareExpertReadingFromPerson,
  runExpertReading,
  runExpertProductReading,
} from './reading/expert-reading-registry.js';
export type {
  ExpertChapterId,
  ExpertDomainId,
  ExpertReadingSelection,
  ExpertReadingPanel,
  ExpertProductContext,
  ExpertProductIntegratedReading,
  PreparedExpertReading,
} from './reading/expert-reading-registry.js';
export {prepareExpertCompatibilityPerson,compareExpertCompatibilityPeople} from './reading/expert-compatibility-context.js';
export type {ExpertCompatibilityRequest} from './reading/expert-compatibility-context.js';

export {projectExpertRealityMonths,projectRealityEventTiming,selectRealityHighlights} from './reading/expert-reality-projection.js';
