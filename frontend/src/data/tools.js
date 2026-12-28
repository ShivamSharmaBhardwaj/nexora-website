import { Combine, FileImage, FileSpreadsheet, FileText, FileType2, FileUser, Images, Mail, Minimize2, QrCode, Scaling, Scissors } from 'lucide-react';

export const tools = [
  { id: 'merge-pdf', name: 'Merge PDF', text: 'Join PDFs in any order', icon: Combine, group: 'PDF' },
  { id: 'split-pdf', name: 'Split PDF', text: 'Extract pages or separate a file', icon: Scissors, group: 'PDF' },
  { id: 'pdf-compressor', name: 'Compress PDF', text: 'Make a PDF smaller', icon: Minimize2, group: 'PDF' },
  { id: 'pdf-to-word', name: 'PDF to Word', text: 'Get editable text from a PDF', icon: FileText, group: 'PDF' },
  { id: 'pdf-to-excel', name: 'PDF to Excel', text: 'Pull tables into a spreadsheet', icon: FileSpreadsheet, group: 'PDF' },
  { id: 'pdf-to-image', name: 'PDF to image', text: 'Save pages as JPG or PNG', icon: FileImage, group: 'PDF' },
  { id: 'image-to-pdf', name: 'Image to PDF', text: 'Photos and scans into one PDF', icon: Images, group: 'Images and codes' },
  { id: 'image-resizer', name: 'Resize image', text: 'Set exact pixels or KB', icon: Scaling, group: 'Images and codes' },
  { id: 'qr-generator', name: 'QR code', text: 'Links, UPI, WiFi, WhatsApp', icon: QrCode, group: 'Images and codes' },
  { id: 'resume-builder', name: 'Resume builder', text: 'Six templates, PDF download', icon: FileUser, group: 'Writing' },
  { id: 'cover-letter', name: 'Cover letter', text: 'Drafted from your details', icon: Mail, group: 'Writing' },
  { id: 'text-to-pdf', name: 'Text to PDF', text: 'Plain text to a clean PDF', icon: FileType2, group: 'Writing' },
];
