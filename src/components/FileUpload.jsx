import React from "react";
import * as pdfjsLib from "pdfjs-dist";

// ✅ Worker setup for Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export const FileUpload = ({ setCallLogs }) => {

  // ✅ Recursive PDF loader with password support
  const loadPdf = async (arrayBuffer, password = undefined) => {
    try {
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, password });
      const pdf = await loadingTask.promise;
      return pdf;
    } catch (err) {
      if (err.name === "PasswordException") {
        const userPass = prompt("This PDF is password-protected. Enter password:");
        if (userPass) return loadPdf(arrayBuffer, userPass);
      }
      throw err;
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();

      // ✅ Load PDF (handles password)
      const pdf = await loadPdf(arrayBuffer);

      // Extract text from all pages
      const pageTexts = await Promise.all(
        Array.from({ length: pdf.numPages }, (_, i) =>
          pdf.getPage(i + 1).then((page) =>
            page.getTextContent().then((content) =>
              content.items.map((item) => item.str).join(" ")
            )
          )
        )
      );

      const fullText = pageTexts.join("\n");

      // Regex to grab call logs
      const logRegex = /(\d+)\s+(\d{2}-\d{2}-\d{4})\s+(\d{2}:\d{2}:\d{2})\s+(\d{10})\s+(\d+)\s+([\d.]+)/g;
      const logs = [];
      let match;
      while ((match = logRegex.exec(fullText)) !== null) {
        const [, sNo, date, time, number, duration, amount] = match;
        logs.push({
          sNo: Number(sNo),
          date,
          time,
          number,
          duration: Number(duration),
          amount: parseFloat(amount),
        });
      }

      // Sort by date & time manually (DD-MM-YYYY format)
      logs.sort((a, b) => {
        const [d1, m1, y1] = a.date.split("-");
        const [d2, m2, y2] = b.date.split("-");
        return new Date(`${y1}-${m1}-${d1}T${a.time}`) - new Date(`${y2}-${m2}-${d2}T${b.time}`);
      });

      setCallLogs(logs);

    } catch (err) {
      console.error("Error reading PDF:", err);
      alert("Failed to read PDF. Make sure the password is correct if protected.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-xl mx-auto h-48 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-all duration-300 mb-6 p-4">
      <label
        htmlFor="file-upload"
        className="flex flex-col items-center justify-center cursor-pointer text-center"
      >
        <span className="text-gray-600 font-medium text-lg">📄 Upload Your PDF</span>
        <span className="text-sm text-gray-400 mt-1">Click to select or drag & drop</span>
        <input
          id="file-upload"
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleFile}
        />
      </label>
    </div>
  );
};
