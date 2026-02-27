export default function FormCard({ title, status, fields, responses }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm">
      <h3 className="font-semibold">{title}</h3>
      <span className="text-xs mt-2 inline-block">{status}</span>
      <div className="flex gap-4 text-sm text-gray-500 mt-3">
        <p>{fields} fields</p>
        <p>{responses} responses</p>
      </div>
    </div>
  );
}
