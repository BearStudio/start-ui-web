import type { Preview } from '@storybook/tanstack-react';
import { useDarkMode } from '@vueless/storybook-dark-mode';
import { StrictMode, useEffect, useLayoutEffect } from 'react';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StoryContext } from 'storybook/internal/csf';

import '@/styles/app.css';
import './preview.css';

import {
  AVAILABLE_LANGUAGES,
  DEFAULT_LANGUAGE_KEY,
} from '../src/lib/i18n/constants';
import i18nGlobal from '../src/lib/i18n/index';
import {
  createAppColorScheme,
  PreferencesProvider,
} from '../src/lib/preferences';
import { Providers } from '../src/providers';

const DocumentationWrapper = ({
  children,
  context,
}: {
  children: ReactNode;
  context: StoryContext;
}) => {
  const { i18n } = useTranslation();

  // Update language
  useEffect(() => {
    i18n.changeLanguage(context.globals.locale);
    const languageConfig = AVAILABLE_LANGUAGES.find(
      ({ key }) => key === context.globals.locale
    );
    if (languageConfig) {
      document.documentElement.lang = languageConfig.key;
      document.documentElement.dir = languageConfig.dir ?? 'ltr';
      document.documentElement.style.fontSize = `${(languageConfig.fontScale ?? 1) * 100}%`;
    }
  }, [context.globals.locale, i18n]);

  return <div id="preview-container">{children}</div>;
};

const colorScheme = createAppColorScheme('light');

const preview: Preview = {
  parameters: {
    layout: 'padded',
    backgrounds: {
      disabled: true,
    },
    darkMode: {
      stylePreview: true,
    },
    docs: {
      codePanel: true,
    },
  },
  initialGlobals: {
    locale: DEFAULT_LANGUAGE_KEY,
  },
  globalTypes: {
    locale: {
      name: 'Locale',
      description: 'Internationalization locale',
      toolbar: {
        icon: 'globe',
        items: AVAILABLE_LANGUAGES.map(({ key }) => ({
          value: key,
          title: i18nGlobal.t(`common:languages.values.${String(key)}`, {
            lng: 'en',
          }),
        })),
      },
    },
  },
  decorators: [
    (story, context) => {
      const isDarkMode = useDarkMode();
      useLayoutEffect(() => {
        colorScheme.set(isDarkMode ? 'dark' : 'light');
      }, [isDarkMode]);
      return (
        <PreferencesProvider colorScheme={colorScheme}>
          <Providers>
            <StrictMode>
              <DocumentationWrapper context={context}>
                {/* Calling as a function to avoid errors. Learn more at:
                 * https://github.com/storybookjs/storybook/issues/15223#issuecomment-1092837912
                 */}
                {story(context)}
              </DocumentationWrapper>
            </StrictMode>
          </Providers>
        </PreferencesProvider>
      );
    },
  ],
};

export default preview;
