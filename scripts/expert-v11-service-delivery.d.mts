import type {KeyObject} from 'node:crypto';
import type {Buffer} from 'node:buffer';
import type {BirthInput} from '../dist/contracts/calculation.js';
import type {ExpertChapterId,ExpertCompatibilityRequest} from '../dist/expert-v11-product.js';

export const DELIVERY_VERSION:'myeongha-expert-v11-service-delivery-v2';
export const MAX_DELIVERY_BYTES:number;
export type ProductChapterId=Exclude<ExpertChapterId,'romance.reunion'>;
export type SectionId='domain-judgment'|'natal-structure'|'strengths-constraints'|'interactions'|'dayun-changes'|'period-flows'|'practical-guidance';
export interface SyntheticPerson {
 personRef:string;
 birthRevisionId:string;
 birth:BirthInput;
}
export interface SyntheticDeliveryRequest {
 mode:'synthetic_validation';
 requestId:string;
 referenceDateTime:string;
 period:{startMonth:{year:number;month:number};monthCount:1};
 subject:SyntheticPerson;
 target?:SyntheticPerson&{relationshipContext:ExpertCompatibilityRequest['relationshipContext']};
 chapters:ProductChapterId[];
}
export interface DeliveryTrust {
 issuer:string;
 audience:string;
 keyId:string;
 engineCommit:string;
 verificationKey:KeyObject;
}
export interface SyntheticArchive {
 raw:Buffer;
 envelope:{payload:Record<string,unknown>;signature:string;readerSource:Record<string,unknown>};
}
export interface NativeFieldRef {
 role:'subject'|'target';
 claimId:string;
 path:(string|number)[];
 nativeClaimIndex:number;
 tokenHash:string;
 metadataHash:string;
 kind?:'review-field';
 chapterId?:ProductChapterId;
 reviewIndex?:number;
 observation?:'source_value'|'evaluated_empty'|'evaluated_withheld'|'withheld_context';
}
export interface NativePanelRef {path:(string|number)[];tokenHash:string}
export interface PacketList {count:number;pages:string[]}
export interface ReceiptDirectory {
 version:typeof DELIVERY_VERSION;
 archiveHash:string;
 engineVersion:string;
 authorityHash:string;
 charts:Record<string,unknown>[];
 relationshipContext:string|null;
 domains:{id:string;hash:string}[];
 chapters:{id:ProductChapterId;hash:string}[];
 compatibility:string[];
 periods:Record<string,unknown>[];
 constraints:{researchOnly:true;officialIssueAuthorized:false;maySell:false;productReleaseAuthorized:false;mayGenerateNewMeaning:false};
}
export interface DeliveryReceipt {payload:Record<string,unknown>;signature:string;directory:ReceiptDirectory}
export interface SourcePacket {kind:string;[key:string]:unknown}
export interface DeliveryResult {
 receipt:DeliveryReceipt;
 packets:Map<string,SourcePacket>;
 domainPackets:{id:string;hash:string;sections:{id:SectionId;state:string;linked:boolean;hash:string}[]}[];
 chapterPackets:{id:ProductChapterId;hash:string}[];
}
export interface ResolvedPanel {
 id:string;title:string;coverage:string;state:string;meaningState:string|null;
 nativePanelRef:NativePanelRef;sourceRefs:string[];claimRefs:NativeFieldRef[];
 unresolvedClaimRefs:string[];paragraphs:string[];children:ResolvedPanel[];
 pairEvidence:{personRef:string;snapshotId:string;factPaths:string[];claimRefs:NativeFieldRef[];unresolvedClaimRefs:string[]}[];
 paragraphRefs:PacketList;
}
export interface ResolvedSection {
 kind:'section';domainId:string;sectionId:SectionId;state:string;sourceFields:NativeFieldRef[];contextRefs:NativeFieldRef[];
 unitRefs:string[];limits:{chapterId:ProductChapterId;limit:string;panelHash:string;claimRefs:NativeFieldRef[]}[];
 reason:string|null;officialSupport:'unapproved';
}
export interface SelectedChapter {
 kind:'chapter';chapterId:ProductChapterId;domainId:string;approval:{chapterId:ProductChapterId;approval:'existing'|'supported'|'bounded';limit:string};
 panelHash:string;panel:ResolvedPanel;sections:ResolvedSection[];
}
export interface DeliveryReader {
 selectChapter(id:ProductChapterId):SelectedChapter;
 resolveMetadata(ref:NativeFieldRef):Record<string,unknown>;
 panel(hash:string):ResolvedPanel;
 list(descriptor:PacketList):unknown[];
 packet(hash:string):SourcePacket;
}
export interface VerifiedDelivery extends DeliveryReader {
 resolve(ref:NativeFieldRef):{metadata:Record<string,unknown>;value:unknown};
 resolvePanelSource(ref:NativePanelRef):unknown;
}
export interface FieldDelivery {
 receipt:{payload:Record<string,unknown>;signature:string};
 packets:Map<string,SourcePacket>;
}
export function verifyDeliveryReceipt(receipt:DeliveryReceipt,request:SyntheticDeliveryRequest,trust:DeliveryTrust):boolean;
export function openDeliveryReader(receipt:DeliveryReceipt,request:SyntheticDeliveryRequest,trust:DeliveryTrust,readPacketByHash:(hash:string)=>SourcePacket|undefined):DeliveryReader;
export function createFieldDelivery(archive:SyntheticArchive,delivery:DeliveryResult,request:SyntheticDeliveryRequest,trust:DeliveryTrust,signingKey:KeyObject,chapterId:ProductChapterId,ref:NativeFieldRef):FieldDelivery;
export function readVerifiedField(fieldReceipt:FieldDelivery['receipt'],readFieldPacket:(hash:string)=>SourcePacket|undefined,parentReceipt:DeliveryReceipt,readParentPacket:(hash:string)=>SourcePacket|undefined,request:SyntheticDeliveryRequest,trust:DeliveryTrust,chapterId:ProductChapterId,ref:NativeFieldRef):{metadata:Record<string,unknown>;value:unknown};
export function createDelivery(archive:SyntheticArchive,request:SyntheticDeliveryRequest,trust:DeliveryTrust,signingKey:KeyObject):DeliveryResult;
export function generateSyntheticDelivery(request:SyntheticDeliveryRequest,trust:DeliveryTrust,signingKey:KeyObject):{archive:SyntheticArchive;delivery:DeliveryResult};
export function verifyDelivery(receipt:DeliveryReceipt,packets:Map<string,SourcePacket>,archive:SyntheticArchive,request:SyntheticDeliveryRequest,trust:DeliveryTrust):boolean;
export function openVerifiedDelivery(receipt:DeliveryReceipt,packets:Map<string,SourcePacket>,archive:SyntheticArchive,request:SyntheticDeliveryRequest,trust:DeliveryTrust):VerifiedDelivery;
export function resolveField(raw:Buffer,ref:NativeFieldRef,expectedArchiveHash:string):unknown;
export function readPacket(receipt:DeliveryReceipt,packets:Map<string,SourcePacket>,hash:string):SourcePacket;
export function readNativeGraph(raw:Buffer):unknown;
