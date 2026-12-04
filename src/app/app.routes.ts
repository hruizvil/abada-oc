import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { ScheduleComponent } from './features/schedule/schedule.component';
import { AboutLandingComponent } from './features/about/about-landing.component';
import { AboutComponent } from './features/about/about.component';
import { ContactComponent } from './features/contact/contact.component';
import { ClassesComponent } from './features/classes/classes.component';
import { PricingComponent } from './features/pricing/pricing.component';
import { RentalComponent } from './features/rental/rental.component';
import { EventsComponent } from './features/events/events.component';
import { GalleryComponent } from './features/gallery/gallery.component';
import { BookComponent } from './features/book/book.component';
import { PrivacyComponent } from './features/privacy/privacy.component';
import { TermsComponent } from './features/terms/terms.component';
import { QuestionnaireComponent } from './features/questionnaire/questionnaire.component';

// `data.seo` keys into PAGE_SEO in core/seo/seo.config.ts, where all the page
// titles and descriptions live. SeoTitleStrategy applies them on navigation.
// Without this data every route silently falls back to the site default, which
// also points every canonical tag at the homepage — worse than no tags at all.
export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    data: { seo: 'home' }
  },
  {
    path: 'schedule',
    component: ScheduleComponent,
    data: { seo: 'schedule' }
  },
  {
    path: 'about',
    component: AboutLandingComponent,
    data: { seo: 'about' }
  },
  {
    // Old, misspelled bio URL ("mestre", masculine) that the previous site
    // exposed and Google still has cached — the correct slug is the feminine
    // "mestra". Must sit before about/:page or the wildcard param would swallow
    // it and render an empty About page. Google will drop the stale 404 on its
    // own; this just lands any human with an old link on the right bio.
    path: 'about/mestre-cigarra',
    redirectTo: 'about/mestra-cigarra',
    pathMatch: 'full'
  },
  {
    path: 'about/:page',
    component: AboutComponent,
    // Metadata depends on :page, so the component sets it itself.
    data: { seoDynamic: true }
  },
  {
    path: 'contact',
    component: ContactComponent,
    data: { seo: 'contact' }
  },
  {
    path: 'book',
    component: BookComponent,
    data: { seo: 'book' }
  },
  {
    path: 'gallery',
    component: GalleryComponent,
    data: { seo: 'gallery' }
  },
  {
    // The combined "Our Programs" page is gone — each audience gets a page that
    // matches the ad and search that brought them here. Anyone landing on the
    // bare /classes (typed, bookmarked, or the nav parent on desktop) goes to Kids.
    path: 'classes',
    redirectTo: 'classes/kids',
    pathMatch: 'full'
  },
  {
    path: 'classes/kids',
    component: ClassesComponent,
    data: { seo: 'classesKids', audience: 'kids' }
  },
  {
    path: 'classes/adults',
    component: ClassesComponent,
    data: { seo: 'classesAdults', audience: 'adults' }
  },
  {
    path: 'pricing',
    component: PricingComponent,
    data: { seo: 'pricing' }
  },
  {
    path: 'events',
    component: EventsComponent,
    data: { seo: 'events' }
  },
  {
    path: 'rental',
    component: RentalComponent,
    data: { seo: 'rental' }
  },
  {
    // Waivers are now collected in person on a studio device, behind the admin
    // login (see /admin/waivers/sign). The old public page is retired, so stray
    // links from before land on the homepage rather than an open, un-gated form.
    path: 'waiver',
    redirectTo: '',
    pathMatch: 'full'
  },
  {
    // Enrolled-students-only questionnaire. Unlinked (not in navigation.json) and
    // reached by direct link, exactly like the waiver.
    path: 'questionnaire',
    component: QuestionnaireComponent,
    data: { seo: 'questionnaire' }
  },
  {
    // Member area (class-card system). Kept out of search; lazy-loaded so the Firebase SDK
    // ships only to visitors of this area. The shell handles sign-in; each page is a child route.
    path: 'member',
    loadComponent: () =>
      import('./features/member/member-shell.component').then((m) => m.MemberShellComponent),
    data: { seo: 'member' },
    children: [
      {
        path: '',
        loadComponent: () => import('./features/member/member-home.component').then((m) => m.MemberHomeComponent)
      },
      {
        path: 'buy',
        loadComponent: () => import('./features/member/member-buy.component').then((m) => m.MemberBuyComponent)
      },
      {
        path: 'schedule',
        loadComponent: () => import('./features/member/member-schedule.component').then((m) => m.MemberScheduleComponent)
      },
      {
        path: 'history',
        loadComponent: () => import('./features/member/member-history.component').then((m) => m.MemberHistoryComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/member/member-profile.component').then((m) => m.MemberProfileComponent)
      }
    ]
  },
  {
    // Admin area. The app shell (sidebar / bottom tabs + top bar) gates access in-component
    // so Firestore ships only to this lazy area; each section is a child route.
    path: 'admin',
    loadComponent: () => import('./shared/layout/shell.component').then((m) => m.ShellComponent),
    data: { seo: 'admin' },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/admin/admin-overview.component').then((m) => m.AdminOverviewComponent)
      },
      {
        path: 'people',
        loadComponent: () =>
          import('./features/admin/admin-people.component').then((m) => m.AdminPeopleComponent)
      },
      {
        path: 'roster',
        loadComponent: () =>
          import('./features/admin/admin-roster.component').then((m) => m.AdminRosterComponent)
      },
      {
        path: 'catalog',
        loadComponent: () =>
          import('./features/admin/admin-catalog.component').then((m) => m.AdminCatalogComponent)
      },
      {
        path: 'questionnaires',
        loadComponent: () =>
          import('./features/admin/admin-questionnaires.component').then((m) => m.AdminQuestionnairesComponent)
      },
      {
        path: 'waivers',
        loadComponent: () =>
          import('./features/admin/admin-waivers.component').then((m) => m.AdminWaiversComponent)
      },
      {
        // In-person waiver signing on a studio device. Reuses the waiver form,
        // gated by the shell like every other admin route; `kiosk` tells the
        // shell to drop its sidebar and the form to drop its public hero.
        path: 'waivers/sign',
        loadComponent: () =>
          import('./features/waiver/waiver.component').then((m) => m.WaiverComponent),
        data: { kiosk: true }
      },
      {
        path: 'followups',
        loadComponent: () =>
          import('./features/admin/admin-followups.component').then((m) => m.AdminFollowupsComponent)
      },
      {
        path: 'tools',
        loadComponent: () =>
          import('./features/admin/admin-tools.component').then((m) => m.AdminToolsComponent)
      }
    ]
  },
  {
    path: 'privacy',
    component: PrivacyComponent,
    data: { seo: 'privacy' }
  },
  {
    path: 'terms',
    component: TermsComponent,
    data: { seo: 'terms' }
  },
  {
    path: '**',
    redirectTo: ''
  }
];
