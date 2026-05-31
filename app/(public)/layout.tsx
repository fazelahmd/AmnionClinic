import { Navbar, TopBar } from '@/components/public/Navbar'
import { Footer } from '@/components/public/Footer'
import { ChatWidget } from '@/components/ChatWidget'
import { LanguageProvider } from '@/components/public/LanguageProvider'
import { getPublicContent } from '@/lib/queries/public-content'
import { getPublicSettings } from '@/lib/queries/public-settings'

export const revalidate = 300

/**
 * Ambil bagian setelah koma pertama untuk ditampilkan ringkas di topbar.
 * Contoh: "Park 8 Boulevard, Bintaro Sektor 9, Tangerang Selatan"
 *      → "Bintaro Sektor 9, Tangerang Selatan"
 */
function shortLocation(address: string): string {
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean)
  if (parts.length <= 2) return parts.join(', ')
  return parts.slice(-2).join(', ')
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, publicContent] = await Promise.all([
    getPublicSettings(),
    getPublicContent(),
  ])
  const chatbotEndpoint = process.env.NEXT_PUBLIC_CHATBOT_ENDPOINT
  const layoutContent = publicContent.layout
  const serviceNavLinks = [
    { href: '/layanan/kehamilan', label: layoutContent.serviceNavLabels.kehamilan },
    { href: '/layanan/anak', label: layoutContent.serviceNavLabels.anak },
    { href: '/layanan/beauty', label: layoutContent.serviceNavLabels.beauty },
    { href: '/kelas', label: layoutContent.serviceNavLabels.kelas },
  ]
  const siteNavLinks = [
    { href: '/tentang-klinik', label: layoutContent.siteNavLabels.tentang },
    { href: '/dokter', label: layoutContent.siteNavLabels.dokter },
    { href: '/blog', label: layoutContent.siteNavLabels.blog },
    { href: '/booking', label: layoutContent.siteNavLabels.booking },
    { href: '/kontak', label: layoutContent.siteNavLabels.kontak },
  ]

  return (
    <LanguageProvider>
      <TopBar
        hoursWeekday={settings.hoursWeekday}
        hoursWeekend={settings.hoursWeekend}
        locationShort={shortLocation(settings.address)}
        appointmentLabel={layoutContent.topbarAppointmentLabel}
      />
      <Navbar
        servicesDropdownLabel={layoutContent.servicesDropdownLabel}
        bookingLabel={layoutContent.navbarBookingLabel}
        drawerServicesTitle={layoutContent.drawerServicesTitle}
        drawerNavigationTitle={layoutContent.drawerNavigationTitle}
        serviceNavLinks={serviceNavLinks}
        siteNavLinks={siteNavLinks}
      />
      <main className="publicMain">{children}</main>
      <Footer
        clinicName={settings.clinicName}
        address={settings.address}
        whatsappNumber={settings.whatsappNumber}
        phoneDisplay={settings.phoneNumber}
        email={settings.email}
        instagramUrl={settings.instagramUrl}
        hoursWeekday={settings.hoursWeekday}
        hoursWeekend={settings.hoursWeekend}
        brandDesc={layoutContent.footerBrandDesc}
        servicesTitle={layoutContent.footerServicesTitle}
        navigationTitle={layoutContent.footerNavigationTitle}
        contactTitle={layoutContent.footerContactTitle}
        privacyLabel={layoutContent.footerPrivacyLabel}
        termsLabel={layoutContent.footerTermsLabel}
        facebookUrl={layoutContent.facebookUrl}
        serviceNavLinks={serviceNavLinks}
        siteNavLinks={siteNavLinks}
      />
      <ChatWidget
        endpoint={chatbotEndpoint}
        clinicPhone={settings.whatsappNumber}
        fallbackMessage={layoutContent.chatFallbackMessage}
      />
    </LanguageProvider>
  )
}
