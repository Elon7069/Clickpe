import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-white">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Copyright */}
          <p className="text-sm text-[#6B7280]">
            © {currentYear} ClickPe. All rights reserved.
          </p>

          {/* Links */}
          <div className="flex items-center gap-6">
            <Link
              href="#"
              className="text-sm text-[#6B7280] hover:text-[#111827] transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="#"
              className="text-sm text-[#6B7280] hover:text-[#111827] transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="#"
              className="text-sm text-[#6B7280] hover:text-[#111827] transition-colors"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

