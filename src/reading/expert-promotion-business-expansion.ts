import type {PreparedExpertReading} from './expert-reading-registry.js';
import {reviewExpertCompoundJudgment} from './expert-v11-compound-judgment.js';
import {reviewExpertCareerPromotion} from './expert-career-promotion.js';
import {reviewExpertBusinessExpansion} from './expert-business-expansion.js';

export function reviewExpertPromotionAndBusinessExpansion(p:PreparedExpertReading){
 const compoundReview=reviewExpertCompoundJudgment(p);
 return {
  snapshotId:p.person.snapshot.snapshotId,
  calculationHash:p.person.snapshot.calculationHash,
  promotion:reviewExpertCareerPromotion(p,compoundReview),
  businessExpansion:reviewExpertBusinessExpansion(p,compoundReview),
  sharedCompoundReview:compoundReview,
  researchOnly:true as const,
  productReleaseAuthorized:false as const,
  eventPredictionAuthorized:false as const
 };
}
