import { format } from 'date-fns';
import type * as React from 'react';

interface DateCellProps {
  date: Date;
}

const DateCell: React.FC<DateCellProps> = ({ date }) => {
  return (
    <>
      <span className="block">{format(date, 'MM/dd/yyyy')}</span>
      <span className="block">{format(date, 'HH:mm:ss')}</span>
    </>
  );
};

export { DateCell };
