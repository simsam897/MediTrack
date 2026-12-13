function Footer() {
  return (
    <footer className="border-t border-[#DCE5DE] bg-[#F3F6F3] px-6 py-4">
      <p className="text-center text-xs text-[#718477]">
        © {new Date().getFullYear()} MediTrack. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
