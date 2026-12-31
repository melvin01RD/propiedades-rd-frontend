interface SubmitButtonProps {
  label: string;
  pendingLabel: string;
  pending: boolean;
}

export default function SubmitButton({ label, pendingLabel, pending }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full py-3 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors disabled:opacity-60 disabled:cursor-wait"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}
