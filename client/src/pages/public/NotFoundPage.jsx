import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import Container from '../../components/ui/Container';
import Button from '../../components/ui/Button';

export const NotFoundPage = () => {
  return (
    <div className="py-20 sm:py-32 bg-slate-50 min-h-screen flex items-center">
      <Container size="narrow">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-8 sm:p-14 text-center space-y-6 max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-full bg-lagoon-50 text-lagoon-600 flex items-center justify-center mx-auto text-3xl font-extrabold">
            404
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.15]">
              Page Not Found
            </h1>
            <p className="text-sm text-slate-500">
              The shore you are looking for has drifted away or does not exist.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/">
              <Button size="md" className="bg-lagoon-600 hover:bg-lagoon-700">
                <Home className="w-4 h-4 mr-2" />
                Return to Home
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default NotFoundPage;
