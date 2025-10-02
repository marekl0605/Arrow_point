import * as React from 'react';
import { type UIMatch, useMatches } from 'react-router';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '~/components/ui/breadcrumb';

type BreadcrumbSegment = { title: string; to?: string };

type BreadcrumbMatch = UIMatch<
  Record<string, unknown>,
  { breadcrumb: (data?: unknown) => BreadcrumbSegment | BreadcrumbSegment[] }
>;

const AdminBreadcrumbs = () => {
  const matches = (useMatches() as unknown as BreadcrumbMatch[]).filter(
    ({ handle }) => handle?.breadcrumb
  );

  if (matches.length === 0) {
    return null;
  }

  const breadcrumbs = matches.flatMap(({ handle, data }) => handle.breadcrumb(data));

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((breadcrumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <React.Fragment key={`${breadcrumb.title}-${index}`}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{breadcrumb.title}</BreadcrumbPage>
                ) : breadcrumb.to ? (
                  <BreadcrumbLink href={breadcrumb.to}>{breadcrumb.title}</BreadcrumbLink>
                ) : (
                  <span>{breadcrumb.title}</span>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export { AdminBreadcrumbs };
