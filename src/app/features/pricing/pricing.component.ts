import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

/**
 * Public pricing page: monthly memberships (set up in person) and prepaid class
 * cards (bought online in the member area). Not in the top nav yet — reached from
 * the "See full pricing" link on the class pages.
 *
 * Prices are hardcoded on purpose. The Firestore catalog is the source of truth for
 * the actual purchasable card prices (and member-buy.component.ts for memberships);
 * duplicating the display values here keeps the Firebase SDK out of the public
 * marketing bundle (it is lazy-loaded only for the member/admin areas). Keep these
 * in step with the catalog when prices change.
 */
@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './pricing.component.html',
  styleUrls: ['./pricing.component.scss']
})
export class PricingComponent {
  protected readonly memberships = [
    { tier: '1× per week', price: 120, desc: 'Perfect for getting started' },
    { tier: '2× per week', price: 160, desc: 'Build skills faster', popular: true },
    { tier: 'Unlimited', price: 180, desc: 'Train as much as you want' }
  ];

  protected readonly cards = [
    {
      name: 'Starter pass', price: 80, per: '$20 / class',
      features: ['4 classes', 'Valid 2 months', 'New students — one per account', 'Check in from your phone']
    },
    {
      name: '4-class card', price: 130, per: '$32.50 / class',
      features: ['4 classes', 'Valid 2 months', 'Check in from your phone']
    },
    {
      name: '10-class card', price: 300, per: '$30 / class', best: true,
      features: ['10 classes', 'Valid 3 months', 'Check in from your phone']
    },
    {
      name: '20-class card', price: 600, per: '$30 / class',
      features: ['20 classes', 'Valid 4 months', 'Best for regulars', 'Check in from your phone']
    }
  ];
}
