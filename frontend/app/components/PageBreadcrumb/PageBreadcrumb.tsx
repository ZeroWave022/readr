import { Fragment } from "react";
import { Link, type To } from "react-router";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/Breadcrumb";

interface BreadcrumbProps {
  items: {
    label: string;
    to?: To; // No "to" means that this is the current page, shown as plain text
  }[];
}

function PageBreadcrumb({ items }: BreadcrumbProps) {
  return (
    <Breadcrumb className="mx-auto w-full max-w-300 px-10 pt-6">
      <BreadcrumbList>
        {items.map((item, index) => (
          <Fragment key={item.label}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {item.to ? (
                <BreadcrumbLink render={<Link to={item.to} />}>
                  {item.label}
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage className="max-w-60 truncate">
                  {item.label}
                </BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export { PageBreadcrumb };
