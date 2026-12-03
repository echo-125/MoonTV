export default function GlobalLoading() {
  return (
    <div className='flex min-h-screen items-center justify-center bg-white/80 dark:bg-black/80'>
      <div className='flex flex-col items-center gap-3'>
        <div className='h-8 w-8 animate-spin rounded-full border-2 border-green-500/30 border-t-green-500' />
        <p className='text-xs text-gray-500 dark:text-gray-400'>页面加载中…</p>
      </div>
    </div>
  );
}
