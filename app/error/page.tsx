type Props = {
  searchParams: Promise<{ message?: string }>;
};

const ErrorPage = async ({ searchParams }: Props) => {
  const { message } = await searchParams;
  return <div>Error: {message}</div>;
};

export default ErrorPage;