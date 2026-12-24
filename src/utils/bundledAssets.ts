import heroFlagshipImg from '../assets/images/panatel_minimal_hero_1798008660630.jpg';
import audioOfferImg from '../assets/images/banner_audio_festival_offer_1797487726548.jpg';
import accessoriesBundleImg from '../assets/images/banner_accessories_bundle_festival_1797487726653.jpg';
import partyboxSpeakerImg from '../assets/images/promo_partybox_speaker_1797388731551.jpg';
import jblHeadphonesImg from '../assets/images/audio_jbl_headphones_1797388731351.jpg';
import usedCertifiedImg from '../assets/images/used_certified_iphone_1797388731996.jpg';
import casesChargersImg from '../assets/images/promo_cases_chargers_1797388731167.jpg';
import contentCreatorImg from '../assets/images/content_creator_gear_1797388732688.jpg';
import showroomGroundImg from '../assets/images/panatel_showroom_clean_1797785092025.jpg';
import showroomFloor2Img from '../assets/images/panatel_floor2_service_1797785075643.jpg';
import slideSpeakersImg from '../assets/images/panatel_slide_speakers_1798074029018.jpg';
import slideCasesImg from '../assets/images/panatel_slide_cases_1798074029798.jpg';
import slideRinglightsImg from '../assets/images/panatel_slide_ringlights_1798074030738.jpg';
import slideStairsImg from '../assets/images/panatel_slide_stairs_1798074030751.jpg';

export const BUNDLED_IMAGES = {
  heroFlagship: heroFlagshipImg,
  audioOffer: audioOfferImg,
  accessoriesBundle: accessoriesBundleImg,
  partyboxSpeaker: partyboxSpeakerImg,
  jblHeadphones: jblHeadphonesImg,
  usedCertified: usedCertifiedImg,
  casesChargers: casesChargersImg,
  contentCreator: contentCreatorImg,
  showroomGround: showroomGroundImg,
  showroomFloor2: showroomFloor2Img,
  slideSpeakers: slideSpeakersImg,
  slideCases: slideCasesImg,
  slideRinglights: slideRinglightsImg,
  slideStairs: slideStairsImg,
} as const;

export type BundledImageKey = keyof typeof BUNDLED_IMAGES;

export const BUNDLED_IMAGE_PRESETS: {
  key: BundledImageKey;
  label: string;
  src: string;
}[] = [
  { key: 'showroomGround', label: 'سالن اصلی و دیوار پاناتل', src: showroomGroundImg },
  { key: 'slideSpeakers', label: 'کابینت شیشه‌ای اسپیکر و پارتی‌باکس', src: slideSpeakersImg },
  { key: 'slideCases', label: 'پیشخوان قاب سیلیکونی و شارژر فست', src: slideCasesImg },
  { key: 'slideRinglights', label: 'ویترین رینگ‌لایت و ولاگینگ', src: slideRinglightsImg },
  { key: 'slideStairs', label: 'پله‌های نورانی و تعمیرات تخصصی', src: slideStairsImg },
  { key: 'heroFlagship', label: 'گوشی، هدفون و اسپیکر (اصلی)', src: heroFlagshipImg },
  { key: 'audioOffer', label: 'هدفون و اسپیکر (تیره)', src: audioOfferImg },
  { key: 'accessoriesBundle', label: 'قاب مگ‌سیف و شارژر فست', src: accessoriesBundleImg },
  { key: 'partyboxSpeaker', label: 'پارتی‌باکس و اسپیکر پرتابل', src: partyboxSpeakerImg },
  { key: 'jblHeadphones', label: 'هدفون و ایرباد بی‌سیم', src: jblHeadphonesImg },
  { key: 'usedCertified', label: 'آیفون و آیپد کارکرده', src: usedCertifiedImg },
  { key: 'casesChargers', label: 'قاب و لوازم جانبی', src: casesChargersImg },
  { key: 'contentCreator', label: 'تجهیزات تولید محتوا', src: contentCreatorImg },
  { key: 'showroomFloor2', label: 'طبقه دوم تعمیرات و نرم‌افزار', src: showroomFloor2Img },
];

export const LEGACY_PATH_TO_BUNDLED: Record<string, string> = {
  '/src/assets/images/hero_flagship_tech_1797388730570.jpg': heroFlagshipImg,
  '/src/assets/images/banner_audio_festival_offer_1797487726548.jpg': audioOfferImg,
  '/src/assets/images/banner_accessories_bundle_festival_1797487726653.jpg': accessoriesBundleImg,
  '/src/assets/images/promo_partybox_speaker_1797388731551.jpg': partyboxSpeakerImg,
  '/src/assets/images/audio_jbl_headphones_1797388731351.jpg': jblHeadphonesImg,
  '/src/assets/images/used_certified_iphone_1797388731996.jpg': usedCertifiedImg,
  '/src/assets/images/promo_cases_chargers_1797388731167.jpg': casesChargersImg,
  '/src/assets/images/content_creator_gear_1797388732688.jpg': contentCreatorImg,
  '/src/assets/images/panatel_showroom_clean_1797785092025.jpg': showroomGroundImg,
  '/src/assets/images/panatel_floor2_service_1797785075643.jpg': showroomFloor2Img,
};

export function resolveBundledOrCustomImage(
  raw?: string | null,
  fallback: string = heroFlagshipImg
): string {
  if (!raw) return fallback;
  if (LEGACY_PATH_TO_BUNDLED[raw]) return LEGACY_PATH_TO_BUNDLED[raw];
  if (raw in BUNDLED_IMAGES) return BUNDLED_IMAGES[raw as BundledImageKey];
  if (
    raw.startsWith('data:') ||
    raw.startsWith('http://') ||
    raw.startsWith('https://') ||
    raw.startsWith('/assets/')
  ) {
    return raw;
  }
  return fallback;
}
