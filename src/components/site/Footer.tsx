import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Github, Instagram, Linkedin, Mail, MessageCircle, Phone, Twitter } from "lucide-react";
import { footerLinksQuery, settingsQuery, type FooterLink } from "@/lib/site-data";

/** Accepts "+92 320 970 0229", "wa.me/+92...", "https://wa.me/92...", raw phone, etc. */
function normalizeWhatsapp(input: string): string {
  const digits = input.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : input;
}

function normalizeFooterUrl(link: FooterLink): string {
  const icon = link.icon.toLowerCase();
  const raw = link.url.trim();
  if (icon === "whatsapp") return normalizeWhatsapp(raw);
  if (icon === "mail" || icon === "email") return raw.includes(":") ? raw : `mailto:${raw}`;
  if (icon === "phone") return raw.includes(":") ? raw : `tel:${raw.replace(/\s/g, "")}`;
  if (/^(https?:|mailto:|tel:)/i.test(raw)) return raw;
  return `https://${raw}`;
}

const footerIconMap = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
  email: Mail,
  whatsapp: MessageCircle,
  phone: Phone,
  twitter: Twitter,
  x: Twitter,
  instagram: Instagram,
  link: ExternalLink,
};

const footerColorClass = {
  github: "bg-white/5 hover:bg-white/10 text-white",
  linkedin: "bg-[#0A66C2]/15 hover:bg-[#0A66C2] text-[#0A66C2] hover:text-white",
  email: "bg-[#EA4335]/15 hover:bg-[#EA4335] text-[#EA4335] hover:text-white",
  whatsapp: "bg-[#25D366]/15 hover:bg-[#25D366] text-[#25D366] hover:text-white",
  phone: "bg-[#22C55E]/15 hover:bg-[#22C55E] text-[#22C55E] hover:text-white",
  twitter: "bg-[#1DA1F2]/15 hover:bg-[#1DA1F2] text-[#1DA1F2] hover:text-white",
  instagram: "bg-[#E4405F]/15 hover:bg-[#E4405F] text-[#E4405F] hover:text-white",
  gray: "bg-white/5 hover:bg-white/10 text-white",
};

function FooterSocialLink({ link }: { link: FooterLink }) {
  const iconKey = link.icon.toLowerCase() as keyof typeof footerIconMap;
  const colorKey = link.color.toLowerCase() as keyof typeof footerColorClass;
  const Icon = footerIconMap[iconKey] ?? ExternalLink;
  return (
    <motion.a
      href={normalizeFooterUrl(link)}
      target={link.icon === "mail" || link.icon === "email" || link.icon === "phone" ? undefined : "_blank"}
      rel="noreferrer"
      whileHover={{ scale: 1.2, y: -2 }}
      whileTap={{ scale: 0.95 }}
      aria-label={link.label}
      className={`w-10 h-10 rounded-full grid place-items-center transition-colors ${footerColorClass[colorKey] ?? footerColorClass.gray}`}
    >
      <Icon className="w-5 h-5" />
    </motion.a>
  );
}

export function Footer() {
  const { data: s } = useQuery(settingsQuery);
  const { data: footerLinks = [] } = useQuery(footerLinksQuery);
  const brand = s?.brand_name ?? "<MisterShah />";

  return (
    <footer className="py-8 sm:py-10 lg:py-12 px-4 sm:px-6 lg:px-4 bg-gray-900 dark:bg-gray-950 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 sm:gap-8 text-center md:text-left">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 bg-gradient-to-r from-blue-400 to-purple-400 dark:from-cyan-400 dark:to-purple-400 bg-clip-text text-transparent">
              {brand}
            </h3>
            <p className="text-gray-400 dark:text-gray-300 mb-3 sm:mb-4 text-sm sm:text-base leading-relaxed">
              {s?.footer_tagline ?? "Building the future of web with cutting-edge technology and innovative solutions."}
            </p>
            <div className="flex justify-center md:justify-start gap-3 sm:gap-4 flex-wrap">
              {footerLinks.map(link => <FooterSocialLink key={link.id} link={link} />)}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3 sm:mb-4 text-white text-base sm:text-lg">Services</h4>
            <ul className="space-y-1 sm:space-y-2 text-gray-400 dark:text-gray-300 text-sm sm:text-base">
              <li><a href="#services" className="hover:text-white dark:hover:text-cyan-400">Web Development</a></li>
              <li><a href="#services" className="hover:text-white dark:hover:text-cyan-400">Blockchain</a></li>
              <li><a href="#services" className="hover:text-white dark:hover:text-cyan-400">Cybersecurity</a></li>
              <li><a href="#services" className="hover:text-white dark:hover:text-cyan-400">Consulting</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3 sm:mb-4 text-white text-base sm:text-lg">Technologies</h4>
            <ul className="space-y-1 sm:space-y-2 text-gray-400 dark:text-gray-300 text-sm sm:text-base">
              <li>React & Next.js</li>
              <li>Node.js & Python</li>
              <li>Solidity & Web3</li>
              <li>Cloud & DevOps</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3 sm:mb-4 text-white text-base sm:text-lg">Contact</h4>
            <ul className="space-y-1 sm:space-y-2 text-white text-sm sm:text-base">
              {s?.email && <li>{s.email}</li>}
              {s?.phone && <li>{s.phone}</li>}
              {s?.location && <li>{s.location}</li>}
              {s?.availability && <li>{s.availability}</li>}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 dark:border-gray-700 mt-6 sm:mt-8 pt-6 sm:pt-8 text-center text-gray-400 dark:text-gray-300 text-sm sm:text-base">
          <p>© {new Date().getFullYear()} {s?.full_name ?? "MisterShah"}. All rights reserved. Built with ❤️ and cutting-edge technology.</p>
        </div>
      </div>
    </footer>
  );
}
