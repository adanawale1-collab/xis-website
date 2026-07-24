import type { Metadata,Viewport } from "next";import "./globals.css";import {Header,Footer} from "@/components/SiteShell";
export const metadata:Metadata={title:{default:"XIS | Xisbiga Isbeddel-doonka Soomaaliyeed",template:"%s | XIS"},description:"Mareegta rasmiga ah ee Xisbiga Isbeddel-doonka Soomaaliyeed.",metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||"https://xis.so")};
export const viewport:Viewport={colorScheme:"light",themeColor:"#05395d"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="so"><body><Header/>{children}<Footer/></body></html>}
