import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { Platform, Share } from 'react-native';

import type { Salon } from './types';

export const salonLink = (salon: Salon) => Linking.createURL(`/s/${salon.code}`);

/** Native share sheet; on web the link is copied instead. Resolves to true when copied. */
export async function shareSalon(salon: Salon): Promise<boolean> {
  const link = salonLink(salon);
  if (Platform.OS === 'web') {
    await Clipboard.setStringAsync(link);
    return true;
  }
  await Share.share({ message: `${salon.name}\n${link}` });
  return false;
}

const digits = (phone: string) => phone.replace(/[^\d]/g, '');

export const callSalon = (salon: Salon) => Linking.openURL(`tel:${salon.phone.replace(/\s/g, '')}`);
export const whatsappSalon = (salon: Salon) => Linking.openURL(`https://wa.me/${digits(salon.phone)}`);
export const whatsappTo = (phone: string, text: string) =>
  Linking.openURL(`https://wa.me/${digits(phone)}?text=${encodeURIComponent(text)}`);
export function mapSalon(salon: Salon) {
  const custom = salon.mapUrl?.trim() ?? '';
  const query = encodeURIComponent(`${salon.name} ${salon.address}`);
  return Linking.openURL(/^https?:\/\//.test(custom) ? custom : `https://www.google.com/maps/search/?api=1&query=${query}`);
}
