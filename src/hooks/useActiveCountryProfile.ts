import { useEffect, useState } from 'react';
import {
  CountryProfile,
  getCachedActiveCountryProfile,
  getCountryPreviewOverride,
  isCubaProfile,
} from '../config/countryProfiles';

export function useActiveCountryProfile(): {
  profile: CountryProfile;
  isCuba: boolean;
  isPreviewActive: boolean;
  previewCode: string | null;
} {
  const read = () => {
    const profile = getCachedActiveCountryProfile();
    const preview = getCountryPreviewOverride();
    return {
      profile,
      isCuba: isCubaProfile(profile),
      isPreviewActive: Boolean(preview),
      previewCode: preview?.countryCode || null,
    };
  };

  const [state, setState] = useState(read);

  useEffect(() => {
    const sync = () => setState(read());
    window.addEventListener('pati_platform_settings_changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('pati_platform_settings_changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return state;
}
