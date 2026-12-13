import type {KeyObject} from 'node:crypto';
import type {Buffer} from 'node:buffer';
import type {BirthInput} from '../dist/contracts/calculation.js';
import type {ExpertCompatibilityRequest} from '../dist/expert-v11-product.js';
import type {ProductChapterId,NativeFieldRef,SelectedChapter,SourcePacket,DeliveryResult} from './expert-v11-service-delivery.mjs';

export const SERVICE_DELIVERY_VERSION:'myeongha-expert-v11-service-delivery-v3';
export const SERVICE_REQUEST_VERSION:'myeongha-expert-v11-service-request-v1';
export const SERVICE_FIELD_VERSION:'myeongha-expert-v11-service-field-v1';
export const SERVICE_MAX_MONTHS:120;
export const MAX_DELIVERY_BYTES:number;
export type ServiceDomainId='wealth'|'career'|'business'|'romance'|'marriage'|'interpersonal'|'family'|'academic'|'health';
export interface ServicePerson {personRef:string;birthRevisionId:string;birth:Omit<BirthInput,'birthplace'|'sexForTraditionalCalculation'>&{sexForTraditionalCalculation:'male'|'female'|'unspecified'}}
export interface ServicePeriod {startMonth:{year:number;month:number};monthCount:number}
export interface ServiceRequest {version:typeof SERVICE_REQUEST_VERSION;mode:'isolated_service_delivery';requestId:string;attemptId:string;requesterRef:string;referenceDateTime:string;period:ServicePeriod;subject:ServicePerson;target?:ServicePerson&{relationshipContext:NonNullable<ExpertCompatibilityRequest['relationshipContext']>};domains:ServiceDomainId[];chapters:ProductChapterId[]}
export interface ServiceTrust {mode:'isolated_test_only';issuer:string;audience:string;keyId:string;requestAuthorityId:string;requestKeyId:string;engineCommit:string;engineVersion:'expert-v11-product-integration.1';verificationKey:KeyObject;requestVerificationKey:KeyObject}
export interface ServiceAuthorization {payload:{version:typeof SERVICE_REQUEST_VERSION;authority:'isolated_test_only';issuer:string;audience:string;keyId:string;engineCommit:string;engineVersion:string;requestId:string;attemptId:string;requestHash:string;officialIssueAuthorized:false;maySell:false};signature:string}
export interface ServiceReceipt {payload:{version:typeof SERVICE_DELIVERY_VERSION;authority:'isolated_test_only';issuer:string;audience:string;keyId:string;engineCommit:string;engineVersion:string;requestId:string;attemptId:string;requestHash:string;authorizationHash:string;nativeGraphHash:string;readerSourceHash:string;directoryRoot:string;indexRoot:string;officialIssueAuthorized:false;productReleaseAuthorized:false;maySell:false;mayGenerateNewMeaning:false};signature:string}
export interface ServiceMemoryArchive {encoding:'native-object-graph-ndjson-v1';parts:Buffer[];byteLength:number}
export interface ServiceDiskArchive {encoding:'native-object-graph-ndjson-v1';storage:'disk-gzip-v1';byteLength:number;compressedBytes:number;partCount:number;readPart(index:number):Buffer;manifest:Record<string,unknown>}
export type ServiceRawArchive=ServiceMemoryArchive|ServiceDiskArchive;
export interface ServiceArchive {raw:ServiceRawArchive;readerSource:Record<string,unknown>}
export interface PacketStore extends Iterable<[string,SourcePacket]> {readonly size:number;get(hash:string):SourcePacket|undefined;has(hash:string):boolean;keys():IterableIterator<string>;values():IterableIterator<SourcePacket>;entries():IterableIterator<[string,SourcePacket]>}
export interface ServiceDelivery {receipt:ServiceReceipt;packets:PacketStore;domainPackets:DeliveryResult['domainPackets'];chapterPackets:DeliveryResult['chapterPackets']}
export interface ServiceAttempt {requestId:string;attemptId:string;requestHash:string;requesterRef:string}
export type AttemptReservation=(request:ServiceAttempt)=>boolean|Promise<boolean>;
export interface ServiceFrame {kind:'frame';frameId:string;frameRole:'primary'|'parent';personRef:string;snapshotId:string;start:string;endExclusive:string;layers:{kind:'dayun'|'annual'|'monthly';start:string;endExclusive:string;[key:string]:unknown}[];eligible:boolean;dayunKnown:boolean;finalClaimId:string;methodClaimIds:string[];holdReasons:string[];records:{key:string;state:string;certainty:string;conditions:readonly string[];recordRefs:readonly string[];claimIds:readonly string[];kind:string;method:string;target:string;role:string;routeKeys:readonly string[];eventKeys:readonly string[];sourceOccurrences:readonly string[];evidence:readonly string[];exclusiveOccurrence?:string;requiredOccurrences?:readonly string[]}[]}
export interface ServicePeriodProjection {personRef:string;snapshotId:string;requestedPeriod:ServicePeriod;requestedInterval:{start:string;endExclusive:string;referenceDateTime:string};scenarios:{scenarioRef:string|null;chronologyClaimId:string;primaryCount:number;frames:ServiceFrame[];primaryFrames:ServiceFrame[];parentFrames:ServiceFrame[];fullCoverage:boolean;series:Record<string,unknown>}[]}
export interface ServiceReader {selectChapter(id:ProductChapterId):SelectedChapter;resolveMetadata(id:ProductChapterId,ref:NativeFieldRef):Record<string,unknown>;periodFrames(role:'subject'|'target'):ServicePeriodProjection}
export interface VerifiedServiceReader extends ServiceReader {createFieldDelivery(key:KeyObject,chapterId:ProductChapterId,ref:NativeFieldRef):ServiceFieldDelivery;createStoredFieldDelivery(key:KeyObject,chapterId:ProductChapterId,ref:NativeFieldRef,directory:string):ServiceFieldDelivery;resolve(id:ProductChapterId,ref:NativeFieldRef):{metadata:Record<string,unknown>;value:unknown}}
export interface ServiceFieldDelivery {receipt:{payload:Record<string,unknown>;signature:string};packets:PacketStore}
export type ReadPacket=(hash:string)=>SourcePacket|undefined;
export function validateServiceRequest(q:ServiceRequest):true;
export function authorizeServiceRequest(q:ServiceRequest,t:ServiceTrust,key:KeyObject):ServiceAuthorization;
export function verifyServiceAuthorization(q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization):boolean;
export function generateServiceDelivery(q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization,signingKey:KeyObject,reserveAttempt:AttemptReservation):Promise<{archive:ServiceArchive;delivery:ServiceDelivery;metrics:{prepareMs:number;interpretMs:number;archiveMs:number;deliveryMs:number;logicalPacketCount:number}}>;
export function generateEphemeralServiceDelivery(q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization,signingKey:KeyObject,reserveAttempt:AttemptReservation):Promise<{delivery:ServiceDelivery;verifiedReader:VerifiedServiceReader;metrics:{prepareMs:number;interpretMs:number;archiveMs:number;totalMs:number;logicalPacketCount:number;rawEquivalentBytes:number;rawStoredBytes:0;nodeCount:number}}>;
export function generateStoredServiceDelivery(q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization,signingKey:KeyObject,reserveAttempt:AttemptReservation,directory:string):ReturnType<typeof generateServiceDelivery>;
export function openStoredServiceDelivery(directory:string):Pick<ServiceDelivery,'receipt'|'packets'>;
export function openStoredServiceArchive(directory:string):{archive:ServiceArchive;delivery:Pick<ServiceDelivery,'receipt'|'packets'>};
export function verifyServiceReceipt(receipt:ServiceReceipt,q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization):boolean;
export function openServiceDeliveryReader(receipt:ServiceReceipt,q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization,read:ReadPacket):ServiceReader;
export function verifyServiceArchive(receipt:ServiceReceipt,packets:PacketStore,archive:ServiceArchive,q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization):boolean;
export function openVerifiedServiceDelivery(receipt:ServiceReceipt,packets:PacketStore,archive:ServiceArchive,q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization):VerifiedServiceReader;
export function createServiceFieldDelivery(archive:ServiceArchive,delivery:ServiceDelivery,q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization,key:KeyObject,chapterId:ProductChapterId,ref:NativeFieldRef):ServiceFieldDelivery;
export function openStoredServiceFieldDelivery(directory:string):ServiceFieldDelivery;
export function readServiceField(field:ServiceFieldDelivery['receipt'],readField:ReadPacket,parent:ServiceReceipt,q:ServiceRequest,t:ServiceTrust,a:ServiceAuthorization,readParent:ReadPacket,chapterId:ProductChapterId,ref:NativeFieldRef):{metadata:Record<string,unknown>;value:unknown};
export function encodeServiceArchive(value:unknown):ServiceMemoryArchive;
export function hashServiceArchive(raw:ServiceRawArchive):string;
export function decodeServiceArchive(raw:ServiceRawArchive):unknown;
export function createPacketTransport():{packets:Map<string,SourcePacket>;put(value:SourcePacket):string;blob(value:unknown):string;logical(value:unknown):string;index(map:Map<string,SourcePacket>):string;archiveParts(raw:ServiceRawArchive):string;readOwnBlob(root:string):Buffer};
