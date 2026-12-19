import { RouterProvider } from 'react-router-dom';
import { ThemeProvider }        from '@/contexts/ThemeContext';
import { LanguageProvider }     from '@/contexts/LanguageContext';
import { SiteContentProvider }  from '@/contexts/SiteContentContext';
import { AdminAuthProvider }    from '@/contexts/AdminAuthContext';
import { PengurusAuthProvider } from '@/contexts/PengurusAuthContext';
import { MemberAuthProvider }   from '@/contexts/MemberAuthContext';
import { router } from '@/routes';

/**
 * App — root component.
 *
 * Provider order (outermost → innermost):
 *   ThemeProvider
 *     LanguageProvider
 *       SiteContentProvider    (Site content + local storage state)
 *         AdminAuthProvider    (/admin/*)
 *           PengurusAuthProvider (/pengurus/*)
 *             MemberAuthProvider (/login)
 *               RouterProvider
 */
export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SiteContentProvider>
          <AdminAuthProvider>
            <PengurusAuthProvider>
              <MemberAuthProvider>
                <RouterProvider router={router} />
              </MemberAuthProvider>
            </PengurusAuthProvider>
          </AdminAuthProvider>
        </SiteContentProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
