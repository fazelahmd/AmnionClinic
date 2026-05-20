import { Navbar, TopBar } from '@/components/public/Navbar'
import { Footer } from '@/components/public/Footer'
import { ChatWidget } from '@/components/ChatWidget'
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
  const settings = await getPublicSettings()
  const chatbotEndpoint = process.env.NEXT_PUBLIC_CHATBOT_ENDPOINT

  return (
    <>
      <TopBar
        hoursWeekday={settings.hoursWeekday}
        hoursWeekend={settings.hoursWeekend}
        locationShort={shortLocation(settings.address)}
      />
      <Navbar whatsappNumber={settings.whatsappNumber} />
      <main>{children}</main>
      <Footer
        clinicName={settings.clinicName}
        address={settings.address}
        whatsappNumber={settings.whatsappNumber}
        phoneDisplay={settings.phoneNumber}
        email={settings.email}
        instagramUrl={settings.instagramUrl}
        hoursWeekday={settings.hoursWeekday}
        hoursWeekend={settings.hoursWeekend}
      />
      <ChatWidget
        endpoint={chatbotEndpoint}
        clinicPhone={settings.whatsappNumber}
        fallbackMessage="Halo Amnion Clinic, saya ingin bertanya tentang layanan klinik."
      />
    </>
  )
}
