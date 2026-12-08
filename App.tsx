import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import Slider from '@react-native-community/slider';
import {
  ArrowLeft, ArrowUpRight, BookOpen, CalendarDays, ChevronsLeft, ChevronsRight, ChevronRight, EllipsisVertical, Heart, Info,
  Coffee, Dumbbell, Gift as GiftIcon, House, Laptop, Music2, PawPrint, Pencil,
  Plane, Plus, ShoppingBag, Sun, Tent, Trash2, Users, X, type LucideIcon,
} from 'lucide-react-native';
import {
  Alert, Image, KeyboardAvoidingView, Linking, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Text as NativeText, TextInput, useColorScheme, View,
  type TextProps,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { CATALOG, CATEGORIES, giftPreviewFor } from './src/catalog';
import {
  daysUntilBirthday, formatDate, localDate, musicArtistsFromNotes, nextBirthday, TAG_GROUPS,
  HOBBIES, LIFESTYLE, STYLE, scoreGifts, scoreGiftsByEmbeddings, semanticRecommendationKey, toggleProfileFavorite, type FavoritesByProfile, type Gift, type GiftGender, type Person, type Purchase,
} from './src/domain';
import { hasHobbyOrLifestyleInterest, hasInterestOrNoteMatch, hobbyMappedTags, profileTagsWithHobbyMappings } from './src/hobbyFilters';
import { loadAppData, saveAppData } from './src/storage';
import { categoryName, copy, formatCurrency, giftName, tagName, t, type Language } from './src/i18n';
import { searchCatalog, skroutzSearchUrl } from './src/liveSearch';
import { SemanticGiftRanker } from './src/SemanticGiftRanker';

type Screen = 'people' | 'editor' | 'recommendations' | 'favorites';
type GiftSortMode = 'recommended' | 'price-low-to-high' | 'price-high-to-low';
type PersonDraft = Omit<Person, 'id'>;
type Palette = ReturnType<typeof paletteFor>;
const LanguageContext = createContext<Language>('el');

function localizedChildren(children: ReactNode, language: Language): ReactNode {
  if (typeof children === 'string') return copy(language, children);
  if (Array.isArray(children)) return children.map((child) => localizedChildren(child, language));
  return children;
}

function Text(props: TextProps) {
  const language = useContext(LanguageContext);
  return <NativeText {...props}>{localizedChildren(props.children, language)}</NativeText>;
}

const DEFAULT_BUDGET = 60;
const MAX_BUDGET = 2000;
const INITIAL_SUBCATEGORY_GIFT_COUNT = 4;
const INITIAL_LIVE_SEARCH_RESULT_COUNT = 20;
const MAX_SEMANTIC_FALLBACK_RECOMMENDATIONS = 20;
const LEGACY_INTEREST_TAGS: Record<string, string[]> = {
  'board games': ['board-games'],
  reading: ['books'],
  'self care': ['self-care'],
};

function paletteFor(dark: boolean) {
  return dark
    ? { background: '#211B23', surface: '#2A232D', text: '#F8F1F4', muted: '#C0B1BC', line: '#423642', accent: '#F08AAF', coral: '#FFA17F', accentSoft: '#402B3A', warning: '#F4A38E', placeholder: '#332A35', selected: '#402B3A', onAccent: '#FFFFFF', hero: '#45303D', heroText: '#FFF2F6', heroMuted: '#E4C5D1', cheer: '#493E2B', cheerText: '#FFF2D0', cheerMuted: '#E7D7B3', avatarColors: ['#49303D', '#3D3348', '#4A3932', '#34433A'], cardColors: ['#332932', '#302B39', '#39302C', '#2D3931'], giftColors: ['#49303D', '#3D3348', '#4A3932', '#34433A'], accents: ['#F08AAF', '#C2A0EF', '#F3B774', '#8CC8A0'], wallpaperColors: ['#D57F9D', '#B39B69', '#CF9077', '#9BAAC5'] }
    : { background: '#FFF8F0', surface: '#FFFEFB', text: '#382A35', muted: '#786C77', line: '#F0E2DE', accent: '#D83F76', coral: '#EA7058', accentSoft: '#FCE6ED', warning: '#A64E39', placeholder: '#FFF0E8', selected: '#FCE6ED', onAccent: '#FFFFFF', hero: '#FFE0E9', heroText: '#562A40', heroMuted: '#775366', cheer: '#FFF0BC', cheerText: '#594621', cheerMuted: '#76643A', avatarColors: ['#F9D3DF', '#E7DAF8', '#FFE1CA', '#DCEEDF'], cardColors: ['#FFF0F4', '#F5F0FC', '#FFF4E8', '#ECF6EF'], giftColors: ['#FCE3EB', '#EEE6F8', '#FDE9D9', '#E2F1E6'], accents: ['#D94E7E', '#9371C8', '#D89545', '#5B9B68'], wallpaperColors: ['#DB7795', '#C4A34E', '#D58D78', '#9583BD'] };
}

function makeStyles(c: Palette) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.background }, screen: { flex: 1, backgroundColor: 'transparent' },
    page: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 40, width: '100%', maxWidth: 1180, alignSelf: 'center' },
    giftGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    giftGridItem: { width: '48%' },
    header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 25, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line, paddingBottom: 12 },
    homeHero: { backgroundColor: c.hero, borderRadius: 24, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: c.line },
    heroBrand: { flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 },
    heroBrandMark: { width: 36, height: 36, borderRadius: 12, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
    heroEyebrow: { color: c.text, fontSize: 18, lineHeight: 22, fontWeight: '800', letterSpacing: -0.3 },
    heroContent: { flexDirection: 'column', alignItems: 'flex-start' },
    heroCopy: { width: '100%' },
    heroKicker: { color: c.accent, fontSize: 11, lineHeight: 16, fontWeight: '800', letterSpacing: 1.4, marginBottom: 10 },
    heroTitle: { color: c.heroText, fontSize: 39, lineHeight: 45, fontWeight: '800', letterSpacing: -1.1 },
    heroAccent: { color: c.coral },
    heroSubtitle: { color: c.heroMuted, fontSize: 15, lineHeight: 23, marginTop: 12, maxWidth: 380 },
    heroButton: { alignSelf: 'flex-start', minHeight: 50, borderRadius: 14, marginTop: 18, paddingHorizontal: 18 },
    homeAside: { backgroundColor: c.cardColors[0], borderRadius: 20, padding: 20, marginTop: 5, marginBottom: 27 },
    asideIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
    asideTitle: { color: c.text, fontSize: 19, lineHeight: 25, fontWeight: '700' },
    asideCopy: { color: c.muted, fontSize: 13, lineHeight: 20, marginTop: 6 },
    homeStats: { flexDirection: 'row', gap: 10, marginTop: 18, paddingTop: 15, borderTopWidth: 1, borderTopColor: c.line },
    homeStat: { flex: 1 },
    homeStatValue: { color: c.text, fontSize: 17, lineHeight: 22, fontWeight: '700' },
    homeStatLabel: { color: c.muted, fontSize: 11, lineHeight: 16, marginTop: 2 },
    title: { color: c.text, fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.5 },
    subtitle: { color: c.muted, fontSize: 14, lineHeight: 21, marginTop: 5 },
    body: { color: c.text, fontSize: 16, lineHeight: 23 }, muted: { color: c.muted, fontSize: 14, lineHeight: 20 },
    small: { color: c.muted, fontSize: 12, lineHeight: 17 },
    action: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
    backAction: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: c.surface },
    row: { flexDirection: 'row', alignItems: 'center' },
    homeColumns: { flexDirection: 'row', alignItems: 'flex-start', gap: 48 },
    homeMain: { flex: 1, minWidth: 0, maxWidth: 700 },
    personRow: { minHeight: 87, flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 13, marginBottom: 9, borderWidth: 1, borderColor: c.line, borderRadius: 12, backgroundColor: c.surface },
    personSelected: { backgroundColor: c.selected, borderColor: c.accent },
    avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentSoft, marginRight: 12, overflow: 'hidden' },
    avatarText: { color: c.accent, fontSize: 15, fontWeight: '700' }, personText: { flex: 1, minWidth: 0 },
    personName: { color: c.text, fontSize: 17, fontWeight: '600', lineHeight: 22 },
    birthdayLine: { color: c.muted, fontSize: 13, lineHeight: 19, marginTop: 3 },
    countdown: { color: c.accent, fontSize: 12, lineHeight: 17, fontWeight: '700', marginTop: 6, backgroundColor: c.accentSoft, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 11, overflow: 'hidden', alignSelf: 'flex-start' },
    sectionTitle: { color: c.text, fontSize: 19, lineHeight: 25, fontWeight: '700', marginTop: 24, marginBottom: 12 },
    fieldLabel: { color: c.text, fontSize: 14, lineHeight: 20, fontWeight: '600', marginBottom: 7 },
    field: { minHeight: 50, borderWidth: 1, borderColor: c.line, borderRadius: 15, backgroundColor: c.surface, color: c.text, paddingHorizontal: 15, paddingVertical: 12, fontSize: 16 },
    birthdayButton: { minHeight: 50, borderWidth: 1, borderColor: c.line, borderRadius: 15, backgroundColor: c.surface, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    multiline: { minHeight: 100, textAlignVertical: 'top' }, fieldGroup: { marginBottom: 17 },
    primaryButton: { minHeight: 52, borderRadius: 17, backgroundColor: c.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, shadowColor: c.accent, shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
    primaryText: { color: c.onAccent, fontSize: 16, fontWeight: '700' },
    secondaryButton: { minHeight: 48, borderRadius: 15, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
    secondaryText: { color: c.text, fontSize: 15, fontWeight: '600' },
    dangerButton: { minHeight: 46, borderRadius: 10, borderWidth: 1, borderColor: c.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
    dangerText: { color: c.warning, fontSize: 15, fontWeight: '600' },
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 22, paddingVertical: 28, marginTop: 6, marginBottom: 12, borderWidth: 1, borderColor: c.line, borderRadius: 24, backgroundColor: c.surface },
    emptyIcon: { width: 76, height: 76, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: c.avatarColors[0], marginBottom: 18 },
    emptyTitle: { color: c.text, fontSize: 23, lineHeight: 29, fontWeight: '700', textAlign: 'center' },
    emptyCopy: { color: c.muted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 9, marginBottom: 22 },
    infoBox: { borderRadius: 17, backgroundColor: c.accentSoft, padding: 16, marginBottom: 18, borderWidth: 1, borderColor: c.line }, infoText: { color: c.text, fontSize: 14, lineHeight: 21 },
    personSummary: { padding: 18, borderWidth: 1, borderColor: c.line, borderRadius: 22, backgroundColor: c.accentSoft },
    noteBox: { borderLeftWidth: 3, borderLeftColor: c.accent, borderRadius: 12, backgroundColor: c.surface, paddingHorizontal: 13, paddingVertical: 10, marginTop: 15 },
    noteText: { color: c.text, fontSize: 15, lineHeight: 22 },
    tagGroup: { marginBottom: 16 }, tagGroupTitle: { color: c.text, fontSize: 14, fontWeight: '600', marginBottom: 9 },
    tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    tag: { minHeight: 37, borderRadius: 19, paddingHorizontal: 13, justifyContent: 'center', borderWidth: 1, borderColor: c.line, backgroundColor: c.surface },
    tagSelected: { backgroundColor: c.accentSoft, borderColor: c.accent }, tagText: { color: c.muted, fontSize: 13, lineHeight: 18 },
    tagTextSelected: { color: c.accent, fontWeight: '600' },
    sliderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    sliderValue: { color: c.accent, fontSize: 16, fontWeight: '700' }, slider: { width: '100%', height: 36, marginTop: 4 },
    filterScroll: { marginHorizontal: -20, marginBottom: 7 }, filterContent: { paddingHorizontal: 20, gap: 8 },
    categoryPill: { minHeight: 36, borderRadius: 18, borderWidth: 1, borderColor: c.line, paddingHorizontal: 13, justifyContent: 'center', backgroundColor: c.surface },
    categoryActive: { backgroundColor: c.accent, borderColor: c.accent }, categoryText: { color: c.muted, fontSize: 13, fontWeight: '600' }, categoryTextActive: { color: c.background },
    giftRow: { padding: 15, marginTop: 11, borderWidth: 1, borderColor: c.line, borderRadius: 23, backgroundColor: c.surface, shadowColor: '#4B3240', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
    giftTop: { flexDirection: 'row', alignItems: 'flex-start' },
    productTile: { width: 76, height: 76, borderRadius: 19, borderWidth: 1, borderColor: c.line, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center', marginRight: 13, overflow: 'hidden', position: 'relative' },
    productImage: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: 18 },
    imageSourceButton: { position: 'absolute', right: 4, bottom: 4, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
    giftMain: { flex: 1, minWidth: 0 }, giftName: { color: c.text, fontSize: 16, lineHeight: 21, fontWeight: '600' },
    giftMeta: { color: c.muted, fontSize: 13, lineHeight: 18, marginTop: 2 }, price: { color: c.text, fontSize: 16, fontWeight: '700', marginTop: 7 },
    bestMatch: { color: c.accent, fontSize: 12, lineHeight: 18, fontWeight: '700', marginBottom: 3 },
    giftTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
    matchTag: { color: c.accent, fontSize: 12, lineHeight: 17, backgroundColor: c.accentSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
    giftActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 13 },
    inlineAction: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: c.line, borderRadius: 13, backgroundColor: c.surface, paddingHorizontal: 11 },
    linkAction: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 5 }, linkText: { color: c.accent, fontSize: 13, fontWeight: '600' },
    modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#0008' },
    modalSheet: { backgroundColor: c.background, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 30 },
    modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
    calendarBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: '#0008' },
    calendarCard: { width: '100%', maxWidth: 360, borderRadius: 22, padding: 18, backgroundColor: c.background, borderWidth: 1, borderColor: c.line },
    calendarHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    calendarNavGroup: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    calendarNavButton: { width: 36, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: c.surface },
    calendarMonth: { color: c.text, fontSize: 17, fontWeight: '700' },
    calendarWeekRow: { flexDirection: 'row', marginBottom: 5 },
    calendarWeekday: { width: '14.2857%', color: c.muted, fontSize: 12, fontWeight: '600', textAlign: 'center' },
    calendarDays: { flexDirection: 'row', flexWrap: 'wrap' },
    calendarDay: { width: '14.2857%', height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
    calendarDaySelected: { backgroundColor: c.accent },
    calendarDayText: { color: c.text, fontSize: 15 },
    calendarDayTextSelected: { color: c.onAccent, fontWeight: '700' },
    feedbackRow: { flexDirection: 'row', gap: 8, marginTop: 7 },
    feedbackChoice: { flex: 1, minHeight: 42, borderRadius: 8, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
    feedbackChoiceActive: { borderColor: c.accent, backgroundColor: c.accentSoft }, feedbackText: { color: c.muted, fontSize: 13, fontWeight: '600' },
    languageGroup: { flexDirection: 'row', alignItems: 'center', overflow: 'hidden', backgroundColor: '#211B23', borderWidth: 1, borderColor: '#423642', borderRadius: 10, paddingHorizontal: 4 },
    languageOption: { minWidth: 34, minHeight: 38, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5, borderBottomWidth: 2, borderBottomColor: 'transparent' },
    languageSelected: { backgroundColor: 'transparent', borderBottomColor: '#F08AAF' },
    languageText: { color: '#E4D9E1', fontSize: 12, fontWeight: '700' },
    languageTextSelected: { color: '#F08AAF' },
  });
}

function BirthdayWallpaper({ width, height }: { width: number; height: number }) {
  const tileWidth = 960;
  const tileHeight = 536;
  const columns = Math.ceil(width / tileWidth);
  const rows = Math.ceil(height / tileHeight);

  return <View
    pointerEvents="none"
    style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    {Array.from({ length: columns * rows }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      return <Image
        key={index}
        source={require('./assets/Gemini_Generated_Image_4ryvct4ryvct4ryv.jpg')}
        resizeMode="cover"
        style={{ position: 'absolute', left: column * tileWidth, top: row * tileHeight, width: tileWidth, height: tileHeight, opacity: 0.32 }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />;
    })}
  </View>;
}

function defaultBirthday() {
  const date = localDate(new Date()); date.setDate(date.getDate() + 30);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function blankDraft(): PersonDraft {
  return { name: '', photo: null, relationship: '', age: 25, gender: 'unisex', birthday: defaultBirthday(), budget: DEFAULT_BUDGET, notes: '', tags: [] };
}
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Kitchen: Coffee, Home: House, Outdoor: Tent, Pets: PawPrint, Sports: Dumbbell,
  Technology: Laptop, Travel: Plane, Music: Music2,
};
function GiftPreview({ gift, language, iconColor, onOpenSource, styles }: {
  gift: Gift;
  language: Language;
  iconColor: string;
  onOpenSource: (url: string) => void;
  styles: ReturnType<typeof makeStyles>;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const Icon = CATEGORY_ICONS[gift.category] ?? BookOpen;
  const imageSource = gift.imageSource;
  const imageCredit = gift.imageCredit;
  return <>
    {gift.image && !imageFailed
      ? <Image source={{ uri: gift.image }} style={styles.productImage} resizeMode="cover" accessibilityLabel={giftName(gift.id, gift.name, language)} onError={() => setImageFailed(true)} />
      : <Icon size={27} color={iconColor} strokeWidth={1.9} />}
    {imageSource && imageCredit
      ? <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${t(language, 'imageSource')}: ${imageCredit}`}
          hitSlop={6}
          onPress={() => onOpenSource(imageSource)}
          style={({ pressed }) => [styles.imageSourceButton, pressed && { opacity: 0.7 }]}
        >
          <Info size={14} color={iconColor} />
        </Pressable>
      : null}
  </>;
}
function musicAlbumGifts(artists: string[], language: Language): Gift[] {
  return artists.flatMap((artist) => {
    const slug = artist.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return ([
      { format: 'vinyl', price: 35, query: 'vinyl' },
      { format: 'cd', price: 20, query: 'CD' },
    ] as const).map(({ format, price, query }) => ({
      id: `artist-album-${slug}-${format}`,
      name: t(language, format === 'vinyl' ? 'artistAlbumVinyl' : 'artistAlbumCd', { artist }),
      category: 'Music',
      price,
      retailer: 'Skroutz',
      url: `https://www.skroutz.gr/search?keyphrase=${encodeURIComponent(`${artist} album ${query}`)}`,
      tags: ['music', ...(format === 'vinyl' ? ['retro'] : [])],
      ...giftPreviewFor(format === 'vinyl' ? 'artist-vinyl' : 'artist-album-cd'),
      broadAppeal: 0.96,
    }));
  });
}
function formatMoney(value: number, language: Language = 'en') {
  return formatCurrency(value, language);
}
function localizedDate(date: Date, options: Intl.DateTimeFormatOptions, language: Language) {
  return formatDate(date, options, language === 'el' ? 'el-GR' : 'en-US');
}
function validBirthday(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.getFullYear() === Number(match[1]) && date.getMonth() === Number(match[2]) - 1 && date.getDate() === Number(match[3]);
}
function birthdayInputLabel(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1].slice(-2)}` : value;
}
function birthdayDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match || !validBirthday(value)) return localDate(new Date());
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function IconButton({ icon: Icon, label, onPress, colors, styles }: {
  icon: LucideIcon; label: string; onPress: () => void; colors: Palette; styles: ReturnType<typeof makeStyles>;
}) {
  const language = useContext(LanguageContext);
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={copy(language, label)} style={styles.action}><Icon size={20} color={colors.text} strokeWidth={2} /></Pressable>;
}

function LanguageSwitch({ language, onChange, colors, styles }: {
  language: Language; onChange: (value: Language) => void; colors: Palette; styles: ReturnType<typeof makeStyles>;
}) {
  return <View style={styles.languageGroup} accessibilityLabel={copy(language, 'Language')}>
    {(['el', 'en'] as const).map((option) => {
      const selected = language === option;
      const label = option === 'el' ? 'ΕΛ' : 'EN';
      const accessibleName = copy(language, option === 'el' ? 'Switch language to Greek' : 'Switch language to English');
      return <Pressable key={option} accessibilityRole="radio" accessibilityLabel={accessibleName} accessibilityState={{ selected }} onPress={() => onChange(option)} style={[styles.languageOption, selected && styles.languageSelected]}>
        <Text style={[styles.languageText, selected && styles.languageTextSelected]}>{label}</Text>
      </Pressable>;
    })}
  </View>;
}

export default function App() {
  const colorScheme = useColorScheme();
  const colors = paletteFor(colorScheme === 'dark');
  const styles = makeStyles(colors);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [language, setLanguage] = useState<Language>('el');
  const [screen, setScreen] = useState<Screen>('people');
  const [people, setPeople] = useState<Person[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [favoritesByProfile, setFavoritesByProfile] = useState<FavoritesByProfile>({});
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [editorReturnScreen, setEditorReturnScreen] = useState<Screen>('people');
  const [draft, setDraft] = useState<PersonDraft>(blankDraft());
  const [birthdayCalendarOpen, setBirthdayCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const date = birthdayDate(blankDraft().birthday);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [ceiling, setCeiling] = useState(DEFAULT_BUDGET);
  const [giftSortMode, setGiftSortMode] = useState<GiftSortMode>('recommended');
  const [visibleRecommendationCounts, setVisibleRecommendationCounts] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [purchaseGiftId, setPurchaseGiftId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [paidPrice, setPaidPrice] = useState('');
  const [liveSearchQuery, setLiveSearchQuery] = useState('');
  const [liveSearchVisibleCount, setLiveSearchVisibleCount] = useState(INITIAL_LIVE_SEARCH_RESULT_COUNT);
  const [liked, setLiked] = useState<boolean | null>(null);
  const [semanticRanked, setSemanticRanked] = useState<{
    key: string;
    recommendations: ReturnType<typeof scoreGiftsByEmbeddings>;
  } | null>(null);

  useEffect(() => {
    loadAppData().then((data) => { setPeople(data.people); setPurchases(data.purchases); setFavoritesByProfile(data.favoritesByProfile); setLanguage(data.language); })
      .catch(() => setStorageError(true)).finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready) saveAppData({ people, purchases, favoritesByProfile, language }).catch(() => setStorageError(true));
  }, [ready, people, purchases, favoritesByProfile, language]);

  const dateLabel = (date: Date, options: Intl.DateTimeFormatOptions) => localizedDate(date, options, language);
  const showAlert = (title: string, message: string, buttons?: Parameters<typeof Alert.alert>[2]) => {
    Alert.alert(copy(language, title), copy(language, message), buttons?.map((button) => ({
      ...button,
      text: button.text ? copy(language, button.text) : button.text,
    })));
  };

  const person = people.find((item) => item.id === selectedPersonId) ?? null;
  const favorites = person ? favoritesByProfile[person.id] ?? [] : [];
  const hasRecommendationInterest = person ? hasHobbyOrLifestyleInterest(person.tags) : false;
  const mappedDraftTags = new Set(hobbyMappedTags(draft.tags));
  const recommendationTags = useMemo(() => person ? profileTagsWithHobbyMappings(person.tags) : [], [person]);
  const liveSearchResults = useMemo(() => searchCatalog(liveSearchQuery, CATALOG), [liveSearchQuery]);
  const visibleLiveSearchResults = liveSearchResults.slice(0, liveSearchVisibleCount);
  const canShowMoreLiveSearchResults = liveSearchVisibleCount < liveSearchResults.length;
  const canShowLessLiveSearchResults = liveSearchVisibleCount > INITIAL_LIVE_SEARCH_RESULT_COUNT;
  const daysLeft = person ? daysUntilBirthday(person.birthday) : 0;
  const birthday = person ? nextBirthday(person.birthday) : null;
  const artistsForEmbedding = useMemo(() => person ? musicArtistsFromNotes(person.notes) : [], [person]);
  const embeddingPerson = useMemo(() => person
    ? { id: person.id, budget: ceiling, notes: person.notes, tags: recommendationTags, age: person.age, gender: person.gender ?? 'unisex' }
    : null, [person, ceiling, recommendationTags]);
  const embeddingGifts = useMemo(() => person
    ? CATALOG.filter((item) => !(artistsForEmbedding.length > 0 && item.id === 'artist-vinyl'))
    : [], [person, artistsForEmbedding.length]);
  const embeddingKey = useMemo(
    () => embeddingPerson ? semanticRecommendationKey(embeddingPerson, embeddingGifts, purchases) : '',
    [embeddingPerson, embeddingGifts, purchases],
  );
  const handleSemanticRanked = useCallback((key: string, recommendations: ReturnType<typeof scoreGiftsByEmbeddings>) => {
    setSemanticRanked({ key, recommendations });
  }, []);
  const recommendationResults = useMemo(() => {
    if (!person || !hasRecommendationInterest) return [];
    const semanticRecommendations = semanticRanked?.key === embeddingKey ? semanticRanked.recommendations : null;
    const matchedSemanticRecommendations = semanticRecommendations?.filter((result) => hasInterestOrNoteMatch(result.matchedTags, result.noteMatch));
    const eligibleSemanticRecommendations = semanticRecommendations?.filter((result) =>
      result.matchedTags.length === 0 || hasInterestOrNoteMatch(result.matchedTags, result.noteMatch),
    );
    const ranked = matchedSemanticRecommendations?.length
      ? matchedSemanticRecommendations
      : eligibleSemanticRecommendations?.slice(0, MAX_SEMANTIC_FALLBACK_RECOMMENDATIONS)
        ?? scoreGifts({ ...person, tags: recommendationTags, budget: ceiling }, embeddingGifts, purchases)
          .filter((result) => hasInterestOrNoteMatch(result.matchedTags, result.noteMatch));
    return semanticRecommendations
      ? ranked
      : [...ranked.filter((result) => result.noteMatch), ...ranked.filter((result) => !result.noteMatch)];
  }, [person, hasRecommendationInterest, semanticRanked, embeddingKey, recommendationTags, ceiling, embeddingGifts, purchases]);

  function openEditor(existing?: Person) {
    setVisibleRecommendationCounts({});
    setEditingPersonId(existing?.id ?? null); setEditorReturnScreen(screen);
    setDraft(existing ? { name: existing.name, photo: existing.photo, relationship: existing.relationship, age: existing.age, gender: existing.gender ?? 'unisex', birthday: existing.birthday, budget: existing.budget, notes: existing.notes, tags: [...existing.tags] } : blankDraft());
    setScreen('editor');
  }
  function savePerson() {
    if (!draft.name.trim()) { showAlert(t(language, 'nameNeeded'), t(language, 'nameNeededBody')); return; }
    if (!draft.relationship.trim()) { showAlert(t(language, 'relationshipNeeded'), t(language, 'relationshipNeededBody')); return; }
    if (!validBirthday(draft.birthday)) { showAlert(t(language, 'birthdayFormatError'), t(language, 'birthdayFormatErrorBody')); return; }
    const saved: Person = { ...draft, name: draft.name.trim(), relationship: draft.relationship.trim(), age: Math.max(0, Number(draft.age) || 0), gender: draft.gender ?? 'unisex', budget: Math.round(draft.budget), id: editingPersonId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
    setPeople((current) => editingPersonId ? current.map((item) => item.id === editingPersonId ? saved : item) : [...current, saved]);
    if (editingPersonId) setScreen(editorReturnScreen);
    else {
      setSelectedPersonId(saved.id);
      setCeiling(saved.budget);
      setScreen('recommendations');
    }
  }
  function deletePerson() {
    if (!editingPersonId) return;
    setDeleteTargetId(editingPersonId);
  }
  function confirmDeletePerson() {
    if (!deleteTargetId) return;
    setPeople((current) => current.filter((item) => item.id !== deleteTargetId));
    setPurchases((current) => current.filter((item) => item.personId !== deleteTargetId));
    setFavoritesByProfile((current) => {
      const updated = { ...current };
      delete updated[deleteTargetId];
      return updated;
    });
    if (selectedPersonId === deleteTargetId || editingPersonId === deleteTargetId) {
      setSelectedPersonId(null);
      setEditingPersonId(null);
      setScreen('people');
    }
    setDeleteTargetId(null);
  }
  async function choosePhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { showAlert(t(language, 'photoAccessOff'), t(language, 'photoAccessBody')); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!result.canceled) setDraft((current) => ({ ...current, photo: result.assets[0].uri }));
  }
  function savePurchase() {
    const numericPrice = Number(paidPrice.replace(/[^\d.]/g, ''));
    if (!person || !purchaseGiftId || !Number.isFinite(numericPrice) || numericPrice <= 0) { showAlert(t(language, 'purchasePriceNeeded'), t(language, 'purchasePriceNeededBody')); return; }
    setPurchases((current) => [...current, { personId: person.id, giftId: purchaseGiftId, boughtAt: new Date().toISOString(), pricePaid: numericPrice, liked }]);
    setPurchaseGiftId(null); setPaidPrice(''); setLiked(null);
  }
  function updateLiked(purchase: Purchase, value: boolean | null) {
    setPurchases((current) => current.map((item) => item === purchase ? { ...item, liked: value } : item));
  }
  function toggleFavorite(gift: Gift) {
    if (!person) return;
    setFavoritesByProfile((current) => toggleProfileFavorite(current, person.id, gift));
  }
  async function openRetailer(item: Gift) {
    try { await Linking.openURL(item.url); }
    catch { showAlert(t(language, 'retailerError'), t(language, 'retailerErrorBody')); }
  }
  async function openImageSource(url: string) {
    try { await Linking.openURL(url); }
    catch { showAlert(t(language, 'imageSourceError'), t(language, 'imageSourceErrorBody')); }
  }
  async function openSkroutzSearch(query: string) {
    const searchTerm = query.trim();
    if (!searchTerm) return;
    try { await Linking.openURL(skroutzSearchUrl(searchTerm)); }
    catch { showAlert(t(language, 'liveSearchError'), t(language, 'liveSearchErrorBody')); }
  }
  async function openLiveSearchResult(item: Gift) {
    try { await Linking.openURL(item.url); }
    catch { showAlert(t(language, 'liveSearchError'), t(language, 'liveSearchErrorBody')); }
  }
  function updateLiveSearchQuery(query: string) {
    setLiveSearchQuery(query);
    setLiveSearchVisibleCount(INITIAL_LIVE_SEARCH_RESULT_COUNT);
  }
  function showMoreLiveSearchResults() {
    setLiveSearchVisibleCount((current) => Math.min(current + INITIAL_LIVE_SEARCH_RESULT_COUNT, liveSearchResults.length));
  }
  function showFewerLiveSearchResults() {
    setLiveSearchVisibleCount((current) => Math.max(current - INITIAL_LIVE_SEARCH_RESULT_COUNT, INITIAL_LIVE_SEARCH_RESULT_COUNT));
  }
  function openRecommendations(item: Person) {
    setSelectedPersonId(item.id);
    setCeiling(item.budget);
    setVisibleRecommendationCounts({});
    setTimeout(() => setScreen('recommendations'), 180);
  }
  function showMoreRecommendationGifts(category: string, totalCount: number) {
    setVisibleRecommendationCounts((current) => ({
      ...current,
      [category]: Math.min((current[category] ?? INITIAL_SUBCATEGORY_GIFT_COUNT) + INITIAL_SUBCATEGORY_GIFT_COUNT, totalCount),
    }));
  }
  function showFewerRecommendationGifts(category: string) {
    setVisibleRecommendationCounts((current) => {
      const nextCount = (current[category] ?? INITIAL_SUBCATEGORY_GIFT_COUNT) - INITIAL_SUBCATEGORY_GIFT_COUNT;
      const updated = { ...current };
      if (nextCount <= INITIAL_SUBCATEGORY_GIFT_COUNT) delete updated[category];
      else updated[category] = nextCount;
      return updated;
    });
  }
  function updateDraft<Key extends keyof PersonDraft>(key: Key, value: PersonDraft[Key]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function openBirthdayCalendar() {
    const date = birthdayDate(draft.birthday);
    setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    setBirthdayCalendarOpen(true);
  }
  const sortedPeople = [...people].sort((a, b) => daysUntilBirthday(a.birthday) - daysUntilBirthday(b.birthday));
  if (!ready) return <SafeAreaProvider><LanguageContext.Provider value={language}><SafeAreaView style={[styles.safe, { alignItems: 'center', justifyContent: 'center' }]}><StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} /><Text style={styles.muted}>{t(language, 'loading')}</Text></SafeAreaView></LanguageContext.Provider></SafeAreaProvider>;

  const header = (title: string, onBack: () => void, action?: { icon: LucideIcon; label: string; onPress: () => void }) => (
    <View style={styles.header}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={t(language, 'goBack')} style={styles.backAction}><ArrowLeft size={21} color={colors.text} /></Pressable>
      <Text style={[styles.personName, { fontSize: 17, textAlign: 'center', flex: 1 }]} numberOfLines={1}>{title}</Text>
      <View style={[styles.row, { gap: 7 }]}><LanguageSwitch language={language} onChange={setLanguage} colors={colors} styles={styles} />
        {action ? <IconButton icon={action.icon} label={t(language, 'editPerson')} onPress={action.onPress} colors={colors} styles={styles} /> : null}
      </View>
    </View>
  );

  const weekStartsOn = language === 'el' ? 1 : 0;
  const weekdayLabels = Array.from({ length: 7 }, (_, index) => {
    const weekday = (weekStartsOn + index) % 7;
    return new Intl.DateTimeFormat(language === 'el' ? 'el-GR' : 'en-US', { weekday: 'short' }).format(new Date(2023, 0, 1 + weekday));
  });
  const firstDayOffset = (calendarMonth.getDay() - weekStartsOn + 7) % 7;
  const daysInCalendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const selectedBirthdayDate = birthdayDate(draft.birthday);

  const editorScreen = <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      {header(editingPersonId ? 'Edit person' : 'Add person', () => setScreen(editorReturnScreen))}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{t(language, 'photo')}</Text>
        <Pressable onPress={choosePhoto} accessibilityRole="button" accessibilityLabel={t(language, draft.photo ? 'changePhoto' : 'choosePhoto')} style={[styles.row, { gap: 12 }]}>
          <View style={styles.avatar}>{draft.photo ? <Image source={{ uri: draft.photo }} style={{ width: 52, height: 52 }} /> : <Users size={21} color={colors.accent} />}</View>
          <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>{draft.photo ? t(language, 'changePhoto') : t(language, 'choosePhoto')}</Text>
          {draft.photo ? <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'removePhoto')} onPress={() => updateDraft('photo', null)}><X size={18} color={colors.muted} /></Pressable> : null}
        </Pressable>
      </View>
      <View style={styles.fieldGroup}><Text style={styles.fieldLabel}>{t(language, 'name')}</Text><TextInput accessibilityLabel={t(language, 'name')} value={draft.name} onChangeText={(value) => updateDraft('name', value)} style={styles.field} autoCapitalize="words" /></View>
      <View style={styles.fieldGroup}><Text style={styles.fieldLabel}>{t(language, 'relationship')}</Text><TextInput accessibilityLabel={t(language, 'relationship')} value={draft.relationship} onChangeText={(value) => updateDraft('relationship', value)} style={styles.field} autoCapitalize="sentences" /></View>
      <View style={styles.fieldGroup}><Text style={styles.fieldLabel}>{t(language, 'age')}</Text><TextInput accessibilityLabel={t(language, 'age')} value={String(draft.age)} onChangeText={(value) => updateDraft('age', Number(value) || 0)} style={styles.field} keyboardType="number-pad" /></View>
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{t(language, 'recipientGender')}</Text>
        <View style={styles.tagWrap}>{(['female', 'male', 'unisex'] as const).map((gender: GiftGender) => {
          const selected = (draft.gender ?? 'unisex') === gender;
          const label = gender === 'female' ? 'genderFemale' : gender === 'male' ? 'genderMale' : 'genderUnisex';
          return <Pressable key={gender} accessibilityRole="radio" accessibilityState={{ selected }} onPress={() => updateDraft('gender', gender)} style={[styles.tag, selected && styles.tagSelected]}>
            <Text style={[styles.tagText, selected && styles.tagTextSelected]}>{t(language, label)}</Text>
          </Pressable>;
        })}</View>
      </View>
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{t(language, 'birthday')}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`${t(language, 'birthday')}: ${birthdayInputLabel(draft.birthday)}`} accessibilityHint={t(language, 'birthdayFormat')} onPress={openBirthdayCalendar} style={styles.birthdayButton}>
          <Text style={styles.body}>{birthdayInputLabel(draft.birthday)}</Text><CalendarDays size={19} color={colors.accent} />
        </Pressable>
        <Text style={[styles.small, { marginTop: 5 }]}>{t(language, 'birthdayFormat')}</Text>
      </View>
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{t(language, 'whatTheyLike')}</Text>
        {Object.entries(TAG_GROUPS).filter(([group]) => group !== 'Clothing style').map(([group, tags]) => <View key={group} style={styles.tagGroup}>
          <Text style={styles.tagGroupTitle}>{copy(language, group)}</Text>
          <View style={styles.tagWrap}>{(group === 'Hobbies'
            ? HOBBIES
            : group === 'Lifestyle'
              ? [...LIFESTYLE, ...tags.filter((tag) => draft.tags.includes(tag) && !LIFESTYLE.some((lifestyleTag) => [lifestyleTag, ...(LEGACY_INTEREST_TAGS[lifestyleTag] ?? [])].includes(tag)))]
              : group === 'Style'
                ? STYLE
              : tags).map((tag) => {
            const legacyTags = LEGACY_INTEREST_TAGS[tag] ?? [];
            const selectionTags = [tag, ...legacyTags];
            const selected = selectionTags.some((item) => draft.tags.includes(item)) || mappedDraftTags.has(tag);
            const mappedOnly = mappedDraftTags.has(tag) && !selectionTags.some((item) => draft.tags.includes(item));
            return <Pressable key={tag} accessibilityRole="checkbox" accessibilityState={{ checked: selected, disabled: mappedOnly }} disabled={mappedOnly} onPress={() => setDraft((current) => ({ ...current, tags: selected ? current.tags.filter((item) => !selectionTags.includes(item)) : [...current.tags, tag] }))} style={[styles.tag, selected && styles.tagSelected]}>
              <Text style={[styles.tagText, selected && styles.tagTextSelected]}>{tagName(tag, language)}</Text>
            </Pressable>;
          })}</View>
        </View>)}
      </View>
      <View style={styles.fieldGroup}><Text style={styles.fieldLabel}>{t(language, 'wants')}</Text><TextInput accessibilityLabel={t(language, 'wants')} value={draft.notes} onChangeText={(value) => updateDraft('notes', value)} style={[styles.field, styles.multiline]} multiline /></View>
      <View style={styles.fieldGroup}>
        <View style={styles.sliderHeader}><Text style={styles.fieldLabel}>{t(language, 'budget')}</Text><Text style={styles.sliderValue}>{formatMoney(draft.budget, language)}</Text></View>
        <Slider accessibilityLabel={t(language, 'budget')} minimumValue={10} maximumValue={MAX_BUDGET} step={5} value={draft.budget} minimumTrackTintColor={colors.accent} maximumTrackTintColor={colors.line} thumbTintColor={colors.accent} onValueChange={(value) => updateDraft('budget', value)} style={styles.slider} />
        <View style={styles.row}><Text style={styles.small}>{formatMoney(10, language)}</Text><Text style={[styles.small, { marginLeft: 'auto' }]}>{formatMoney(MAX_BUDGET, language)}</Text></View>
      </View>
      <Pressable onPress={savePerson} accessibilityRole="button" style={styles.primaryButton}><Text style={styles.primaryText}>{editingPersonId ? t(language, 'saveChanges') : t(language, 'addPerson')}</Text></Pressable>
      {editingPersonId ? <Pressable onPress={deletePerson} accessibilityRole="button" style={[styles.dangerButton, { marginTop: 10 }]}><Trash2 size={17} color={colors.warning} /><Text style={[styles.dangerText, { marginLeft: 7 }]}>{t(language, 'deletePerson')}</Text></Pressable> : null}
    </ScrollView>
  </KeyboardAvoidingView>;

  const homeAside = <View style={[styles.homeAside, windowWidth >= 900 && { width: 300, marginTop: 32 }]}>
    <View style={styles.asideIcon}><Sun size={23} color={colors.accent} strokeWidth={2} /></View>
    <Text style={styles.asideTitle}>{t(language, 'homeTipTitle')}</Text>
    <Text style={styles.asideCopy}>{t(language, 'homeTipBody')}</Text>
    <View style={styles.homeStats}>
      <View style={styles.homeStat}><Text style={styles.homeStatValue}>{people.length}</Text><Text style={styles.homeStatLabel}>{t(language, 'peopleCount')}</Text></View>
      <View style={styles.homeStat}><Text style={styles.homeStatValue}>{sortedPeople.length ? t(language, 'daysAway', { days: daysUntilBirthday(sortedPeople[0].birthday) }) : '—'}</Text><Text style={styles.homeStatLabel}>{t(language, 'nextBirthdayLabel')}</Text></View>
    </View>
  </View>;

  const peopleScreen = <View style={styles.screen}><ScrollView contentContainerStyle={styles.page}>
    <View style={styles.header}>
      <View style={styles.heroBrand}><View style={styles.heroBrandMark}><GiftIcon size={19} color={colors.onAccent} strokeWidth={2.5} /></View><Text style={styles.heroEyebrow} numberOfLines={1}>{t(language, 'appName')}</Text></View>
      <LanguageSwitch language={language} onChange={setLanguage} colors={colors} styles={styles} />
    </View>
    <View style={windowWidth >= 900 ? styles.homeColumns : undefined}>
    <View style={windowWidth >= 900 ? styles.homeMain : undefined}>
    <View style={styles.homeHero}>
      <View style={styles.heroContent}><View style={styles.heroCopy}>
        <Text style={styles.heroKicker}>{t(language, 'homeKicker')}</Text>
        <Text style={styles.heroTitle}>{t(language, 'homeHeadline')}{'\n'}<NativeText style={styles.heroAccent}>{t(language, 'homeHeadlineAccent')}</NativeText></Text>
        <Text style={styles.heroSubtitle}>{t(language, 'homeDescription')}</Text>
        <Pressable onPress={() => openEditor()} accessibilityRole="button" style={[styles.primaryButton, styles.heroButton]}><Plus size={18} color={colors.onAccent} /><Text style={[styles.primaryText, { marginLeft: 8 }]}>{t(language, 'addPerson')}</Text></Pressable>
      </View></View>
    </View>
    {storageError ? <View style={styles.infoBox}><Text style={styles.infoText}>Could not save your changes. Check device storage and try again.</Text></View> : null}
    {windowWidth < 900 ? homeAside : null}
    <View style={[styles.row, { justifyContent: 'space-between', marginBottom: 10, paddingHorizontal: 2 }]}><Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>{t(language, 'peopleSectionTitle')}</Text>{people.length > 0 ? <Text style={styles.small}>{people.length}</Text> : null}</View>
    {people.length === 0 ? <View style={styles.emptyState}>
      <View style={styles.emptyIcon}><GiftIcon size={28} color={colors.accent} /></View>
      <Text style={styles.emptyTitle}>{t(language, 'emptyTitle')}</Text>
      <Text style={styles.emptyCopy}>{t(language, 'emptyCopy')}</Text>
    </View> : sortedPeople.map((item, index) => {
      const itemDays = daysUntilBirthday(item.birthday), itemDate = nextBirthday(item.birthday);
      const itemBirthday = itemDate ? dateLabel(itemDate, { month: 'long', day: 'numeric', year: 'numeric' }) : item.birthday;
      const itemCountdown = itemDays === 0 ? t(language, 'birthdayToday') : t(language, 'daysAway', { days: itemDays });
      return <View key={item.id} style={[styles.personRow, { backgroundColor: colors.cardColors[index % colors.cardColors.length] }, item.id === selectedPersonId && styles.personSelected]}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}, ${t(language, 'relationship')}: ${item.relationship}, ${t(language, 'age')}: ${item.age}, ${t(language, 'birthday')}: ${itemBirthday}, ${itemCountdown}`} onPress={() => openRecommendations(item)} style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center' }}>
          <View style={[styles.avatar, { backgroundColor: colors.avatarColors[index % colors.avatarColors.length] }]}>{item.photo ? <Image source={{ uri: item.photo }} style={{ width: 42, height: 42 }} /> : <Text style={styles.avatarText}>{item.name.trim().slice(0, 1).toUpperCase()}</Text>}</View>
          <View style={styles.personText}><NativeText style={styles.personName} numberOfLines={1}>{item.name}</NativeText><Text style={styles.birthdayLine}><NativeText>{item.relationship}</NativeText> | {t(language, 'age')} {item.age}</Text><Text style={styles.birthdayLine}>{itemBirthday}</Text><Text style={styles.countdown}>{itemCountdown}</Text></View>
          <ChevronRight size={17} color={colors.muted} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'profileActions', { name: item.name })} accessibilityHint={t(language, 'deleteProfileHint')} onPress={() => setDeleteTargetId(item.id)} style={styles.action}>
          <EllipsisVertical size={19} color={colors.muted} />
        </Pressable>
      </View>;
    })}
    </View>
    {windowWidth >= 900 ? homeAside : null}
    </View>
  </ScrollView></View>;

  const recommendationScreen = person ? (() => {
    const artists = artistsForEmbedding;
    const recommendations = recommendationResults;
    const sortedRecommendations = giftSortMode === 'recommended'
      ? recommendations
      : [...recommendations].sort((a, b) => {
        const priceDifference = a.gift.price - b.gift.price;
        return giftSortMode === 'price-low-to-high' ? priceDifference : -priceDifference;
      });
    const recommendationGroups = new Map<string, typeof sortedRecommendations>();
    for (const result of sortedRecommendations) {
      const category = result.gift.category;
      const categoryRecommendations = recommendationGroups.get(category) ?? [];
      categoryRecommendations.push(result);
      recommendationGroups.set(category, categoryRecommendations);
    }
    const sortOptions = [
      { value: 'recommended', label: 'sortRecommended' },
      { value: 'price-low-to-high', label: 'sortPriceLowToHigh' },
      { value: 'price-high-to-low', label: 'sortPriceHighToLow' },
    ] as const;
    const feedbackPurchases = purchases.filter((purchase) => purchase.personId === person.id);
    const recommendationHeader = <>
      {header(t(language, 'recommendations'), () => setScreen('people'), { icon: Pencil, label: t(language, 'editPerson'), onPress: () => openEditor(person) })}
      <View style={styles.personSummary}><Text style={styles.title}>{t(language, 'personGifts', { name: person.name })}</Text><Text style={styles.subtitle}><NativeText>{person.relationship}</NativeText> | {t(language, 'age')} {person.age} | {birthday ? dateLabel(birthday, { month: 'long', day: 'numeric', year: 'numeric' }) : person.birthday} | {daysLeft === 0 ? t(language, 'birthdayToday') : t(language, 'birthdayAway', { days: daysLeft })}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`${t(language, 'favorites')} (${favorites.length})`} onPress={() => setScreen('favorites')} style={[styles.secondaryButton, { alignSelf: 'flex-start', marginTop: 14 }]}>
          <Heart size={17} color={colors.accent} />
          <Text style={[styles.secondaryText, { marginLeft: 8 }]}>{t(language, 'favorites')} ({favorites.length})</Text>
        </Pressable>
        {person.notes.trim() ? <View style={styles.noteBox}><Text style={[styles.small, { color: colors.accent, marginBottom: 3 }]}>{t(language, 'youNoted')}</Text><NativeText style={styles.noteText}>{person.notes}</NativeText></View> : null}</View>
    </>;
    const recommendationContent = <>
      <View>
        <Text style={styles.sectionTitle}>{t(language, 'liveSearchTitle')}</Text>
        <TextInput
          accessibilityLabel={t(language, 'liveSearchInput')}
          value={liveSearchQuery}
          onChangeText={updateLiveSearchQuery}
          placeholder={t(language, 'liveSearchPlaceholder')}
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={styles.field}
        />
        {liveSearchQuery.trim() ? liveSearchResults.length > 0
          ? <>
            {visibleLiveSearchResults.map((gift, index) => <View key={gift.id} style={[styles.giftRow, { borderLeftWidth: 4, borderLeftColor: colors.accents[index % colors.accents.length] }]}>
              <View style={styles.giftTop}>
                <View style={[styles.productTile, { backgroundColor: colors.giftColors[index % colors.giftColors.length] }]}>
                  <GiftPreview gift={gift} language={language} iconColor={colors.accents[index % colors.accents.length]} onOpenSource={openImageSource} styles={styles} />
                </View>
                <View style={styles.giftMain}>
                  <Text style={styles.giftName}>{giftName(gift.id, gift.name, language)}</Text>
                  <Text style={styles.giftMeta}>{categoryName(gift.category, language)}</Text>
                  <Text style={styles.price}>{formatMoney(gift.price, language)}</Text>
                  <Text style={styles.small}>{t(language, 'samplePrice')}</Text>
                </View>
              </View>
              <View style={styles.giftTags}>{gift.tags.map((tag) => <Text key={tag} style={styles.matchTag}>{tagName(tag, language)}</Text>)}</View>
              <View style={styles.giftActions}>
                <Pressable accessibilityRole="link" accessibilityLabel={`Αναζήτηση ${giftName(gift.id, gift.name, language)} στο Skroutz`} onPress={() => openLiveSearchResult(gift)} style={styles.linkAction}>
                  <Text style={styles.linkText}>Αναζήτηση στο Skroutz</Text><ArrowUpRight size={14} color={colors.accent} />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={t(language, favorites.some((item) => item.id === gift.id) ? 'removeFavorite' : 'addFavorite', { gift: giftName(gift.id, gift.name, language) })} accessibilityState={{ selected: favorites.some((item) => item.id === gift.id) }} onPress={() => toggleFavorite(gift)} style={styles.inlineAction}>
                  <Heart size={18} color={favorites.some((item) => item.id === gift.id) ? colors.accent : colors.text} fill={favorites.some((item) => item.id === gift.id) ? colors.accent : 'transparent'} />
                </Pressable>
              </View>
            </View>)}
            {canShowMoreLiveSearchResults || canShowLessLiveSearchResults ? <View style={[styles.row, { gap: 10, marginTop: 14 }]}>
              {canShowMoreLiveSearchResults ? <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(language, 'seeMore')}
              onPress={showMoreLiveSearchResults}
              style={[styles.secondaryButton, { alignSelf: 'flex-start' }]}
              >
              <Text style={styles.secondaryText}>{t(language, 'seeMore')}</Text>
              </Pressable> : null}
              {canShowLessLiveSearchResults ? <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(language, 'seeLess')}
              onPress={showFewerLiveSearchResults}
              style={[styles.secondaryButton, { alignSelf: 'flex-start' }]}
              >
              <Text style={styles.secondaryText}>{t(language, 'seeLess')}</Text>
              </Pressable> : null}
            </View> : null}
          </>
          : <View style={styles.emptyState}>
              <Text style={styles.emptyCopy}>Δεν βρέθηκαν προϊόντα στον κατάλογο για αυτή την αναζήτηση</Text>
              <Pressable accessibilityRole="link" accessibilityLabel="Αναζήτηση στο Skroutz" onPress={() => openSkroutzSearch(liveSearchQuery)} style={styles.primaryButton}>
                <Text style={styles.primaryText}>Αναζήτηση στο Skroutz</Text>
              </Pressable>
            </View>
          : null}
      </View>
      {hasRecommendationInterest && embeddingPerson && (person.notes.trim() || person.tags.length > 0) ? <SemanticGiftRanker
        inputKey={embeddingKey}
        language={language}
        colors={{ text: colors.text, muted: colors.muted, warning: colors.warning }}
        onRanked={handleSemanticRanked}
      /> : null}
      <View style={{ marginTop: 20 }}><View style={styles.sliderHeader}><Text style={styles.fieldLabel}>{t(language, 'priceCeiling')}</Text><Text style={styles.sliderValue}>{formatMoney(ceiling, language)}</Text></View>
        <Slider accessibilityLabel={t(language, 'priceCeiling')} minimumValue={10} maximumValue={MAX_BUDGET} step={5} value={ceiling} minimumTrackTintColor={colors.accent} maximumTrackTintColor={colors.line} thumbTintColor={colors.accent} onValueChange={setCeiling} style={styles.slider} />
        <Text style={styles.small}>{t(language, 'overBudgetMoves')}</Text></View>
      <View style={{ marginTop: 16, marginBottom: 4 }}>
        <Text style={[styles.fieldLabel, { marginBottom: 8 }]}>{t(language, 'sortBy')}</Text>
        <View style={styles.tagWrap}>{sortOptions.map((option) => {
          const selected = giftSortMode === option.value;
          return <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ selected }} onPress={() => setGiftSortMode(option.value)} style={[styles.tag, selected && styles.tagSelected]}>
            <Text style={[styles.tagText, selected && styles.tagTextSelected]}>{t(language, option.label)}</Text>
          </Pressable>;
        })}</View>
      </View>
      {[...recommendationGroups].map(([category, results]) => {
        const visibleCount = visibleRecommendationCounts[category] ?? INITIAL_SUBCATEGORY_GIFT_COUNT;
        const canShowMore = visibleCount < results.length;
        const canShowLess = visibleCount > INITIAL_SUBCATEGORY_GIFT_COUNT;
        const visibleResults = results.slice(0, visibleCount);
        return <View key={category}>
          <Text style={styles.sectionTitle}>{categoryName(category, language)}</Text>
          <View style={windowWidth >= 900 ? styles.giftGrid : undefined}>{visibleResults.map((result, index) => {
        const semanticSimilarity = 'semanticSimilarity' in result && typeof result.semanticSimilarity === 'number'
          ? result.semanticSimilarity
          : undefined;
        return <View key={result.gift.id} style={[styles.giftRow, windowWidth >= 900 && styles.giftGridItem, { borderLeftWidth: 4, borderLeftColor: colors.accents[index % colors.accents.length] }]}>
          <View style={styles.giftTop}><View style={[styles.productTile, { backgroundColor: colors.giftColors[index % colors.giftColors.length] }]}><GiftPreview gift={result.gift} language={language} iconColor={colors.accents[index % colors.accents.length]} onOpenSource={openImageSource} styles={styles} /></View><View style={styles.giftMain}>
            {giftSortMode === 'recommended' && result.gift.id === sortedRecommendations[0]?.gift.id ? <Text style={[styles.bestMatch, { alignSelf: 'flex-start', backgroundColor: colors.accentSoft, paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden' }]}>{t(language, 'bestMatch')}</Text> : null}<Text style={styles.giftName}>{giftName(result.gift.id, result.gift.name, language)}</Text><Text style={styles.giftMeta}>{categoryName(result.gift.category, language)}</Text><Text style={styles.small}>{semanticSimilarity !== undefined
              ? t(language, 'recommendationReasonSemantic', { score: semanticSimilarity.toFixed(2) })
              : result.noteMatch
                ? t(language, 'recommendationReasonNotes', { terms: result.matchedNoteTerms.join(', ') })
                : 'genderDefault' in result && result.genderDefault
                  ? t(language, 'recommendationReasonGenderDefault')
                : t(language, 'recommendationReasonCategories', { categories: result.matchedTags.map((tag) => tagName(tag, language)).join(', ') })}</Text><Text style={styles.price}>{formatMoney(result.gift.price, language)}</Text><Text style={styles.small}>{t(language, 'samplePrice')}</Text>
          </View></View>
          <View style={styles.giftTags}>{result.matchedNoteTerms.map((term) => <Text key={`note-${term}`} style={[styles.matchTag, { color: colors.onAccent, backgroundColor: colors.accent }]}>{term}</Text>)}{result.matchedTags.map((tag) => <Text key={`tag-${tag}`} style={styles.matchTag}>{tagName(tag, language)}</Text>)}
            {result.alreadyBought ? <Text style={styles.small}>{t(language, 'boughtBefore')}</Text> : null}</View>
          <View style={styles.giftActions}>
            <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'openRetailer', { gift: giftName(result.gift.id, result.gift.name, language), retailer: result.gift.retailer })} onPress={() => openRetailer(result.gift)} style={styles.linkAction}><Text style={styles.linkText}>{t(language, 'viewAt', { retailer: result.gift.retailer })}</Text><ArrowUpRight size={14} color={colors.accent} /></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t(language, favorites.some((item) => item.id === result.gift.id) ? 'removeFavorite' : 'addFavorite', { gift: giftName(result.gift.id, result.gift.name, language) })} accessibilityState={{ selected: favorites.some((item) => item.id === result.gift.id) }} onPress={() => toggleFavorite(result.gift)} style={styles.inlineAction}>
              <Heart size={18} color={favorites.some((item) => item.id === result.gift.id) ? colors.accent : colors.text} fill={favorites.some((item) => item.id === result.gift.id) ? colors.accent : 'transparent'} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'recordBuying', { gift: giftName(result.gift.id, result.gift.name, language) })} onPress={() => { setPurchaseGiftId(result.gift.id); setPaidPrice(String(result.gift.price)); }} style={styles.inlineAction}><ShoppingBag size={15} color={colors.text} /></Pressable>
          </View>
        </View>;
          })}</View>
          {canShowMore || canShowLess ? <View style={[styles.row, { gap: 10, marginTop: 14 }]}>
            {canShowMore ? <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(language, 'seeMore')}
              onPress={() => showMoreRecommendationGifts(category, results.length)}
              style={[styles.secondaryButton, { alignSelf: 'flex-start' }]}
            >
              <Text style={styles.secondaryText}>{t(language, 'seeMore')}</Text>
            </Pressable> : null}
            {canShowLess ? <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(language, 'seeLess')}
              onPress={() => showFewerRecommendationGifts(category)}
              style={[styles.secondaryButton, { alignSelf: 'flex-start' }]}
            >
              <Text style={styles.secondaryText}>{t(language, 'seeLess')}</Text>
            </Pressable> : null}
          </View> : null}
        </View>;
      })}
      {!hasRecommendationInterest
        ? <Text style={[styles.muted, { marginTop: 18 }]}>{t(language, 'selectInterestForRecommendations')}</Text>
        : recommendations.length === 0 ? <Text style={[styles.muted, { marginTop: 18 }]}>{t(language, 'noGifts')}</Text> : null}
      {feedbackPurchases.length > 0 ? <View><Text style={styles.sectionTitle}>{t(language, 'pastGifts')}</Text>{feedbackPurchases.map((purchase, index) => {
        const boughtGift = CATALOG.find((item) => item.id === purchase.giftId)
          ?? musicAlbumGifts(artists, language).find((item) => item.id === purchase.giftId);
        if (!boughtGift) return null;
        return <View key={`${purchase.giftId}-${purchase.boughtAt}-${index}`} style={{ paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line }}>
          <Text style={styles.body}>{giftName(boughtGift.id, boughtGift.name, language)} | {formatMoney(purchase.pricePaid, language)}</Text><Text style={[styles.small, { marginTop: 3 }]}>{t(language, 'didTheyLikeIt')}</Text>
          <View style={styles.feedbackRow}>{[{ label: t(language, 'yes'), value: true }, { label: t(language, 'notSure'), value: null }, { label: t(language, 'no'), value: false }].map((choice) => {
            const active = purchase.liked === choice.value;
            return <Pressable key={choice.label} accessibilityRole="radio" accessibilityState={{ selected: active }} onPress={() => updateLiked(purchase, choice.value)} style={[styles.feedbackChoice, active && styles.feedbackChoiceActive]}><Text style={[styles.feedbackText, active && { color: colors.accent }]}>{choice.label}</Text></Pressable>;
          })}</View>
        </View>;
      })}</View> : null}
    </>;
    return <View style={styles.screen}><ScrollView contentContainerStyle={styles.page}>
      {recommendationHeader}
      {recommendationContent}
    </ScrollView></View>;
  })() : peopleScreen;

  const favoritesScreen = person ? <View style={styles.screen}><ScrollView contentContainerStyle={styles.page}>
    {header(t(language, 'favorites'), () => setScreen('recommendations'))}
    {favorites.length === 0
      ? <View style={styles.emptyState}><View style={styles.emptyIcon}><Heart size={32} color={colors.accent} /></View><Text style={styles.emptyCopy}>{t(language, 'noFavorites')}</Text></View>
      : favorites.map((gift, index) => <View key={gift.id} style={[styles.giftRow, { borderLeftWidth: 4, borderLeftColor: colors.accents[index % colors.accents.length] }]}>
          <View style={styles.giftTop}>
            <View style={[styles.productTile, { backgroundColor: colors.giftColors[index % colors.giftColors.length] }]}>
              <GiftPreview gift={gift} language={language} iconColor={colors.accents[index % colors.accents.length]} onOpenSource={openImageSource} styles={styles} />
            </View>
            <View style={styles.giftMain}>
              <Text style={styles.giftName}>{giftName(gift.id, gift.name, language)}</Text>
              <Text style={styles.giftMeta}>{categoryName(gift.category, language)}</Text>
              <Text style={styles.price}>{formatMoney(gift.price, language)}</Text>
              <Text style={styles.small}>{t(language, 'samplePrice')}</Text>
            </View>
          </View>
          <View style={styles.giftTags}>{gift.tags.map((tag) => <Text key={tag} style={styles.matchTag}>{tagName(tag, language)}</Text>)}</View>
          <View style={styles.giftActions}>
            <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'openRetailer', { gift: giftName(gift.id, gift.name, language), retailer: gift.retailer })} onPress={() => openRetailer(gift)} style={styles.linkAction}>
              <Text style={styles.linkText}>{t(language, 'viewAt', { retailer: gift.retailer })}</Text><ArrowUpRight size={14} color={colors.accent} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'removeFavorite', { gift: giftName(gift.id, gift.name, language) })} accessibilityState={{ selected: true }} onPress={() => toggleFavorite(gift)} style={styles.inlineAction}>
              <Heart size={18} color={colors.accent} fill={colors.accent} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'recordBuying', { gift: giftName(gift.id, gift.name, language) })} onPress={() => { setPurchaseGiftId(gift.id); setPaidPrice(String(gift.price)); }} style={styles.inlineAction}>
              <ShoppingBag size={15} color={colors.text} />
            </Pressable>
          </View>
        </View>)}
  </ScrollView></View> : peopleScreen;

  const purchaseGift = [...CATALOG, ...musicAlbumGifts(person ? musicArtistsFromNotes(person.notes) : [], language)]
    .find((item) => item.id === purchaseGiftId);
  return <SafeAreaProvider><LanguageContext.Provider value={language}><SafeAreaView style={styles.safe}>
    <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    <BirthdayWallpaper width={windowWidth} height={windowHeight} />
    {screen === 'people' ? peopleScreen : screen === 'editor' ? editorScreen : screen === 'favorites' ? favoritesScreen : recommendationScreen}
    <Modal visible={birthdayCalendarOpen} transparent animationType="fade" onRequestClose={() => setBirthdayCalendarOpen(false)}>
      <View style={styles.calendarBackdrop}>
        <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <View style={styles.calendarNavGroup}>
              <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'previousYear')} onPress={() => setCalendarMonth((current) => new Date(current.getFullYear() - 1, current.getMonth(), 1))} style={styles.calendarNavButton}>
                <ChevronsLeft size={17} color={colors.text} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'previousMonth')} onPress={() => setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))} style={styles.calendarNavButton}>
                <ArrowLeft size={17} color={colors.text} />
              </Pressable>
            </View>
            <Text style={styles.calendarMonth}>{new Intl.DateTimeFormat(language === 'el' ? 'el-GR' : 'en-US', { month: 'long', year: 'numeric' }).format(calendarMonth)}</Text>
            <View style={styles.calendarNavGroup}>
              <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'nextMonth')} onPress={() => setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))} style={styles.calendarNavButton}>
                <ChevronRight size={17} color={colors.text} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'nextYear')} onPress={() => setCalendarMonth((current) => new Date(current.getFullYear() + 1, current.getMonth(), 1))} style={styles.calendarNavButton}>
                <ChevronsRight size={17} color={colors.text} />
              </Pressable>
            </View>
          </View>
          <View style={styles.calendarWeekRow}>{weekdayLabels.map((weekday, index) => <Text key={`${weekday}-${index}`} style={styles.calendarWeekday}>{weekday}</Text>)}</View>
          <View style={styles.calendarDays}>
            {Array.from({ length: 42 }, (_, index) => {
              const day = index - firstDayOffset + 1;
              if (day < 1 || day > daysInCalendarMonth) return <View key={index} style={styles.calendarDay} />;
              const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
              const selected = date.getTime() === selectedBirthdayDate.getTime();
              const dateValue = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              return <Pressable key={index} accessibilityRole="button" accessibilityLabel={localizedDate(date, { dateStyle: 'full' }, language)} accessibilityState={{ selected }} onPress={() => { updateDraft('birthday', dateValue); setBirthdayCalendarOpen(false); }} style={[styles.calendarDay, selected && styles.calendarDaySelected]}>
                <Text style={[styles.calendarDayText, selected && styles.calendarDayTextSelected]}>{day}</Text>
              </Pressable>;
            })}
          </View>
          <Pressable accessibilityRole="button" onPress={() => setBirthdayCalendarOpen(false)} style={[styles.secondaryButton, { marginTop: 12 }]}>
            <Text style={styles.secondaryText}>{t(language, 'close')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
    <Modal visible={Boolean(purchaseGiftId)} transparent animationType="none" onRequestClose={() => setPurchaseGiftId(null)}>
      <View style={styles.modalBackdrop}><View style={styles.modalSheet}>
        <View style={styles.modalHeader}><Text style={styles.personName}>{t(language, 'recordPurchase')}</Text><Pressable accessibilityRole="button" accessibilityLabel={t(language, 'close')} onPress={() => setPurchaseGiftId(null)}><X size={22} color={colors.text} /></Pressable></View>
        <Text style={styles.fieldLabel}>{purchaseGift ? giftName(purchaseGift.id, purchaseGift.name, language) : ''}</Text><Text style={[styles.small, { marginBottom: 7 }]}>{t(language, 'pricePaid')}</Text>
        <TextInput accessibilityLabel={t(language, 'pricePaid')} value={paidPrice} onChangeText={setPaidPrice} style={styles.field} keyboardType="decimal-pad" />
        <Text style={[styles.fieldLabel, { marginTop: 17 }]}>{t(language, 'didTheyLikeIt')}</Text>
        <View style={styles.feedbackRow}>{[{ label: t(language, 'yes'), value: true }, { label: t(language, 'notSure'), value: null }, { label: t(language, 'no'), value: false }].map((choice) => {
          const active = liked === choice.value;
          return <Pressable key={choice.label} accessibilityRole="radio" accessibilityState={{ selected: active }} onPress={() => setLiked(choice.value)} style={[styles.feedbackChoice, active && styles.feedbackChoiceActive]}><Text style={[styles.feedbackText, active && { color: colors.accent }]}>{choice.label}</Text></Pressable>;
        })}</View>
        <Pressable onPress={savePurchase} accessibilityRole="button" style={[styles.primaryButton, { marginTop: 20 }]}><Text style={styles.primaryText}>{t(language, 'savePurchase')}</Text></Pressable>
      </View></View>
    </Modal>
    <Modal visible={deleteTargetId !== null} transparent animationType="fade" onRequestClose={() => setDeleteTargetId(null)}>
      <View style={styles.modalBackdrop}><View style={styles.modalSheet}>
        <View style={styles.modalHeader}><Text style={styles.personName}>{t(language, 'deleteQuestion')}</Text><Pressable accessibilityRole="button" accessibilityLabel={t(language, 'close')} onPress={() => setDeleteTargetId(null)}><X size={22} color={colors.text} /></Pressable></View>
        <Text style={styles.infoText}>{t(language, 'deletePersonBody', { name: people.find((item) => item.id === deleteTargetId)?.name ?? '' })}</Text>
        <View style={[styles.row, { gap: 10, marginTop: 18 }]}>
          <Pressable onPress={() => setDeleteTargetId(null)} accessibilityRole="button" style={[styles.secondaryButton, { flex: 1 }]}><Text style={styles.secondaryText}>{t(language, 'cancel')}</Text></Pressable>
          <Pressable onPress={confirmDeletePerson} accessibilityRole="button" style={[styles.primaryButton, { flex: 1, backgroundColor: colors.warning }]}><Text style={styles.primaryText}>{t(language, 'delete')}</Text></Pressable>
        </View>
      </View></View>
    </Modal>
  </SafeAreaView></LanguageContext.Provider></SafeAreaProvider>;
}
