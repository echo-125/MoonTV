export default function UpdatesLoading() {
  return (
    <div className='mx-auto max-w-[1800px] px-4 py-6 sm:px-8 sm:py-8 md:pl-72'>
      <div className='mb-8 space-y-3'>
        <div className='h-4 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-800' />
        <div className='h-8 w-40 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800' />
        <div className='h-4 w-64 animate-pulse rounded bg-gray-100 dark:bg-gray-800/70' />
      </div>
      <div className='mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3'>
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className={`h-24 animate-pulse rounded-2xl border border-gray-200/60 bg-gray-100/70 dark:border-gray-800 dark:bg-gray-900/40 ${index === 2 ? 'col-span-2 sm:col-span-1' : ''}`}
          />
        ))}
      </div>
      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-7'>
        {Array.from({ length: 7 }).map((_, index) => (
          <div
            key={index}
            className='h-72 animate-pulse rounded-2xl border border-gray-200/60 bg-gray-100/60 dark:border-gray-800 dark:bg-gray-900/30'
          />
        ))}
      </div>
    </div>
  );
}
