import html2pdf from 'html2pdf.js';

export function usePdfExport() {
  async function exportToPdf(elementId: string = 'print-container', filename: string = 'Laporan-Eksekutif-Kindera.pdf') {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error(`Element #${elementId} not found`);
      return;
    }

    const opt = {
      margin: 0,
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true, 
        letterRendering: true,
        scrollX: 0,
        scrollY: 0
      },
      jsPDF: { 
        unit: 'mm', 
        format: 'a4', 
        orientation: 'portrait' as const
      },
      pagebreak: { 
        mode: ['avoid-all', 'css', 'legacy'] 
      }
    };

    try {
      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.warn('html2pdf fallback to window.print():', err);
      window.print();
    }
  }

  function triggerPrint() {
    window.print();
  }

  return {
    exportToPdf,
    triggerPrint
  };
}
