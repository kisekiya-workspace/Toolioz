'use client';

import React from 'react';
import NextLink from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Mail, Sparkles, Terminal, FileText, Calculator, Gamepad2, Hammer } from 'lucide-react';
import { ToolPublisherArticle } from '@/components/content/ToolPublisherArticle';
import { localizedLink } from '@/lib/localized-routes';
import { localizedPageCopy } from '@/lib/localized-copy';
import { useSiteLocale } from './SiteLocale';

function Link({ href, children, ...props }: React.ComponentProps<typeof NextLink>) {
  const { locale, text } = useSiteLocale();
  const path = typeof href === 'string' ? href : undefined;
  const label = typeof children === 'string' ? (path && path !== '/' ? localizedPageCopy(locale, path)?.title ?? text(children) : text(children)) : children;
  return <NextLink prefetch={false} href={path ? localizedLink(locale, path) : href} {...props}>{label}</NextLink>;
}

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { text } = useSiteLocale();

  return (
    <>
      <ToolPublisherArticle />
      <footer className="mt-auto bg-[#fafafa] py-10 text-[#171717] shadow-[var(--header-border-bottom)] dark:bg-[#0a0a0a] dark:text-[#ededed] sm:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        
        <div className="mb-10 flex flex-col gap-4 pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#171717] dark:text-[#ededed]"
            >
              <Image
                src="/tooliozLogo.svg"
                alt="Toolioz logo"
                width={30}
                height={30}
                className="rounded-lg"
              />
              <span>Toolioz</span>
            </Link>
            <span className="hidden sm:inline-block text-zinc-300 dark:text-zinc-700">•</span>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-lg leading-relaxed">
              {text("Calculators and file tools with documented formulas. Inputs stay in the browser when a page says so.")}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f2f2f2] px-3 py-1 text-[11px] font-normal text-[#4d4d4d] dark:bg-[#171717] dark:text-[#a1a1a1]">
              <span className="size-2.5 rounded-full bg-[#45A557]" />
              <span>{text("Tool inputs stay local where stated")}</span>
            </div>
          </div>
        </div>

        {/* 5-Column Navigation Grid */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 mb-12">
          
          {/* Column 1: Financial Engines */}
          <div className="flex flex-col gap-2.5">
            <h4 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#171717] dark:text-[#ededed]">
              <Calculator size={13} className="text-blue-600 dark:text-blue-400" />
              {text('Finance Suite')}
            </h4>
            <Link href="/finance" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Finance Hub")}
            </Link>
            <Link href="/finance/sip-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              SIP Calculator
            </Link>
            <Link href="/finance/lumpsum-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Lumpsum Calculator
            </Link>
            <Link href="/finance/income-tax" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Income Tax Calculator
            </Link>
            <Link href="/finance/fd-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Fixed Deposit
            </Link>
            <Link href="/finance/mortgage-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Home / vehicle EMI
            </Link>
            <Link href="/finance/loan-prepayment" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Loan prepayment
            </Link>
            <Link href="/finance/retirement-corpus" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Retirement corpus
            </Link>
            <Link href="/finance/gst-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              GST Calculator
            </Link>
          </div>

          {/* Column 2: Developer Suite */}
          <div className="flex flex-col gap-2.5">
            <h4 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#171717] dark:text-[#ededed]">
              <Terminal size={13} className="text-amber-600 dark:text-amber-400" />
              {text('Dev Tools')}
            </h4>
            <Link href="/devtools" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Developer Hub")}
            </Link>
            <Link href="/devtools/json-formatter" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              JSON Formatter
            </Link>
            <Link href="/devtools/jwt-decoder" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              JWT Token Decoder
            </Link>
            <Link href="/devtools/regex-tester" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Regex Tester & Debugger
            </Link>
            <Link href="/devtools/uuid-generator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              UUID Generator
            </Link>
            <Link href="/devtools/hash-generator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Hash Generator
            </Link>
            <Link href="/devtools/chmod-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              chmod Calculator
            </Link>
            <Link href="/devtools/x-hidden-image" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              X Tap-to-Reveal PNG
            </Link>
          </div>

          {/* Column 3: PDF & Document Tools */}
          <div className="flex flex-col gap-2.5">
            <h4 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#171717] dark:text-[#ededed]">
              <FileText size={13} className="text-red-600 dark:text-red-400" />
              {text("PDF & Studio")}
            </h4>
            <Link href="/pdftools" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("PDF Utilities Hub")}
            </Link>
            <Link href="/pdftools/merge-pdf" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Merge Multiple PDFs")}
            </Link>
            <Link href="/pdftools/split-pdf" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Split PDF")}
            </Link>
            <Link href="/pdftools/image-to-pdf" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Images to PDF")}
            </Link>
            <Link href="/pdftools/pdf-to-image" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("PDF to Images")}
            </Link>
            <Link href="/pdftools/pdf-to-word" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("PDF to Word")}
            </Link>
            <Link href="/design/background-remover" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Background remover")}
            </Link>
            <Link href="/biodata" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Marriage Biodata Studio")}
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <h4 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#171717] dark:text-[#ededed]">
              <Gamepad2 size={13} className="text-emerald-600 dark:text-emerald-400" />
              {text("Gaming")}
            </h4>
            <Link href="/gaming" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Gaming Hub")}
            </Link>
            <Link href="/minecraft/circle-generator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Minecraft Circle Generator
            </Link>
            <Link href="/gaming/mouse-sensitivity-converter" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Sensitivity Converter
            </Link>
            <Link href="/gaming/cs2-to-valorant-sens" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              CS2 to Valorant Sens
            </Link>
            <Link href="/pokemon/type-weakness-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Pokemon Type Weakness
            </Link>
            <Link href="/dnd/dice-roller" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              D&D Dice Roller
            </Link>
            <Link href="/dnd/5e-encounter-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              5e Encounter Calculator
            </Link>
            <h4 className="mt-4 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#171717] dark:text-[#ededed]">
              <Hammer size={13} className="text-pink-600 dark:text-pink-400" />
              {text("Makers")}
            </h4>
            <Link href="/makers" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Makers Hub")}
            </Link>
            <Link href="/craft/knitting-gauge-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Knitting Gauge
            </Link>
            <Link href="/music/bpm-to-ms-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              BPM to MS
            </Link>
            <Link href="/maker/filament-weight-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Filament Length
            </Link>
            <Link href="/home/aquarium-volume-calculator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Aquarium Volume
            </Link>
            <Link href="/devtools/css-clamp-generator" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              CSS Clamp
            </Link>
            <Link href="/converters/roman-numeral-date" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              Roman Numeral Date
            </Link>
          </div>

          {/* Column 4: Guides & Comparisons */}
          <div className="flex flex-col gap-2.5">
            <h4 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#171717] dark:text-[#ededed]">
              <Sparkles size={13} className="text-purple-600 dark:text-purple-400" />
              {text("Guides")}
            </h4>
            <Link href="/blog" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Guides")}
            </Link>
            <Link href="/how-to" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Step-by-Step How-To")}
            </Link>
            <Link href="/how-to/calculate-sip-returns" className="text-xs text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors truncate">
              {text("Calculate SIP Returns")}
            </Link>
            <Link href="/how-to/format-json-and-fix-errors" className="text-xs text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors truncate">
              {text("Format JSON")}
            </Link>
            <Link href="/how-to/reduce-home-loan-interest" className="text-xs text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors truncate">
              {text("Reduce home-loan interest")}
            </Link>
          </div>

          {/* Column 5: Company & Support */}
          <div className="flex flex-col gap-2.5">
            <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#171717] dark:text-[#ededed]">
              {text("Company & Legal")}
            </h4>
            <Link href="/about" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("About Toolioz")}
            </Link>
            <Link href="/privacy-policy" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Privacy Policy")}
            </Link>
            <Link href="/terms" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Terms of Service")}
            </Link>
            <Link href="/third-party-licenses" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Third-Party Licenses")}
            </Link>
            <Link href="/contact" className="text-xs text-[#8f8f8f] hover:text-[#171717] dark:text-[#8f8f8f] dark:hover:text-[#ededed]">
              {text("Contact & Feedback")}
            </Link>
            <a
              href="mailto:support@toolioz.com"
              className="inline-flex items-center gap-1.5 pt-2 text-xs text-[#8f8f8f] hover:text-[#171717] dark:hover:text-[#ededed]"
            >
              <Mail size={12} />
              <span>support@toolioz.com</span>
            </a>
          </div>
        </div>

        {/* Modern Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-xs text-[#8f8f8f] sm:flex-row">
          <p>© {currentYear} Toolioz. Documented calculators and browser utilities.</p>
          <div className="flex items-center gap-4 text-zinc-400">
            <span className="flex items-center gap-1">
              <ShieldCheck size={13} className="text-[#45A557]" />
              <span>{text("Local processing where labelled")}</span>
            </span>
            <span>•</span>
            <Link href="/privacy-policy" className="hover:text-zinc-700 dark:hover:text-zinc-200">{text("Privacy details")}</Link>
          </div>
        </div>

      </div>
    </footer>
    </>
  );
}
