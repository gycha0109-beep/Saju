import {createHash} from 'node:crypto';
import type {FamilyPilotExactLeaseV1} from './family-pilot-prepared-source-proof-v1.js';

const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/u;
const products={
 'wealth.base':['wealth.acquire','wealth.accumulate','wealth.manage','wealth.invest'],
 'business.base':['business.aptitude','business.start','business.manage','business.partner','business.expand'],
 'romance.base':['romance.new','romance.develop'],
} as const;
const prop=(o:unknown):o is Record<string,unknown>=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const exact=(o:Record<string,unknown>,list:readonly string[])=>Object.keys(o).length===list.length&&list.every(k=>Object.hasOwn(o,k));
const matches=(x:unknown,re:RegExp):x is string=>typeof x==='string'&&re.test(x);
const stamp=/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d\d\dZ$/u;
const clock=/^(?:[01]\d|2[0-3]):[0-5]\d:00(?:\.0{1,6})?$/u;
export type FamilyPilotNativeRequestV1=Readonly<{
  lease:FamilyPilotExactLeaseV1;
  referenceDateTime:string;
  period:Readonly<{startMonth:Readonly<{year:number;month:number}>;monthCount:12}>;
  subject:Readonly<{personRef:string;birthRevisionId:string;birth:Readonly<{
   calendarType:'solar'|'lunar';date:Readonly<{year:number;month:number;day:number}>;
   time:{known:false}|{known:true;hour:number;minute:number};
   sexForTraditionalCalculation:'male'|'female'|'unspecified';isLeapMonth?:boolean;
  }>;}>;
  domains:readonly string[];chapters:readonly string[];
}>;
/** Parse only the exact scoped wire accepted from the single-claim private job.
 * Compare with the authoritative leased birth record before calculating.
 * The returned value is not an issuance proof. */
export async function admitFamilyPilotNativeRequestV1(input:Readonly<{
 bytes:Uint8Array;nowMs:number;
 /** Internal server setting used only after the native-hop caller was authenticated. */
 authenticatedNativeHop?:true;
 readAuthorizedBirth(lease:FamilyPilotExactLeaseV1):Promise<unknown>;
}>):Promise<FamilyPilotNativeRequestV1|null>{
 try{
  const {bytes,nowMs}=input;
  if(!(bytes instanceof Uint8Array)||!bytes.length||bytes.length>8192||!Number.isSafeInteger(nowMs))return null;
  const raw=Buffer.from(bytes),r:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
  if(!prop(r)||!exact(r,['version','lease','birth','referenceAt','period'])||r.version!=='family-pilot-source-request-v1'||
     !prop(r.lease)||!exact(r.lease,['subjectId','readingId','attemptId','birthRevisionId','productId'])||
     !prop(r.birth)||!prop(r.period)||!exact(r.period,['startMonth','monthCount'])||r.period.monthCount!==12||
     !prop(r.period.startMonth)||!exact(r.period.startMonth,['year','month'])||!matches(r.referenceAt,stamp))return null;
  const {subjectId,readingId,attemptId,birthRevisionId,productId}=r.lease;
  if(!matches(subjectId,uuid)||!matches(readingId,uuid)||!matches(attemptId,uuid)||!matches(birthRevisionId,uuid)||
    typeof productId!=='string'||!Object.hasOwn(products,productId))return null;
  const product=productId as FamilyPilotExactLeaseV1['productId'],ref=Date.parse(r.referenceAt);
  if(!Number.isSafeInteger(ref)||new Date(ref).toISOString()!==r.referenceAt||ref>nowMs+10000||ref<nowMs-(input.authenticatedNativeHop===true?180000:60000))return null;
  const civil=new Date(ref+9*3600000),year=civil.getUTCFullYear(),month=civil.getUTCMonth()+1;
  if(year<1900||year>2099||r.period.startMonth.year!==year||r.period.startMonth.month!==month)return null;
  const fields=['calendarType','birthDate','birthTime','timeKnown','isLeapMonth','sex'];
  const {calendarType,birthDate,birthTime,timeKnown,isLeapMonth,sex}=r.birth;
  if(!exact(r.birth,fields)||(calendarType!=='solar'&&calendarType!=='lunar')||!matches(birthDate,/^\d{4}-\d\d-\d\d$/u)||
     typeof timeKnown!=='boolean'||(timeKnown?!matches(birthTime,clock):birthTime!==null)||
     (calendarType==='solar'?isLeapMonth!==null&&isLeapMonth!==false:typeof isLeapMonth!=='boolean')||
     (sex!==null&&sex!=='male'&&sex!=='female'&&sex!=='unspecified'))return null;
  // Never infer a birthday, leap month, or birth minute. The receiver will then
  // match the exact normalized DB representation under the same lease.
  const [y,m,d]=birthDate.split('-').map(Number);
  if(y===undefined||m===undefined||d===undefined||y<1900||y>year||m<1||m>12||d<1||d>31||
    (calendarType==='solar'&&(new Date(Date.UTC(y,m-1,d)).toISOString().slice(0,10)!==birthDate||Date.UTC(y,m-1,d)>ref)))return null;
  const lease=Object.freeze({subjectId,readingId,attemptId,birthRevisionId,productId:product,sourceRequestHash:createHash('sha256').update(raw).digest('hex')});
  const db=await input.readAuthorizedBirth(lease);
  if(!prop(db)||!exact(db,fields)||!fields.every(k=>db[k]===(r.birth as Record<string,unknown>)[k]))return null;
  const t=typeof birthTime==='string'?birthTime.split(':'):null;
  const birth:FamilyPilotNativeRequestV1['subject']['birth']={calendarType,date:Object.freeze({year:y,month:m,day:d}),
   time:t?Object.freeze({known:true as const,hour:Number(t[0]),minute:Number(t[1])}):Object.freeze({known:false as const}),
   sexForTraditionalCalculation:sex??'unspecified',...(calendarType==='lunar'?{isLeapMonth:isLeapMonth===true}:{})};
  const chapters=products[product],domains=[product.split('.')[0]!];
  return Object.freeze({lease,referenceDateTime:r.referenceAt,period:Object.freeze({startMonth:Object.freeze({year,month}),monthCount:12}),
   subject:Object.freeze({personRef:subjectId,birthRevisionId,birth:Object.freeze(birth)}),domains:Object.freeze(domains),chapters});
 }catch{return null;}
}
