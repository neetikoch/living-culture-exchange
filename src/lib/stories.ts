export type Story = { id: string; title: string; village: string; district: string; category: string; author: string; excerpt: string; image: string };
export const sampleStories: Story[] = [
  { id: "1", title: "Lanterns on the River", village: "Rangtia", district: "Sherpur", category: "Festival", author: "Neeti Koch", excerpt: "On the last evening of the fair, every boat carried a small light home.", image: "/posters/festival.jpg" },
  { id: "2", title: "Grandmother's Winter Pitha", village: "Rangtia", district: "Sherpur", category: "Food", author: "Neeti Koch", excerpt: "Steam, rice flour and date syrup — winter tasted like this.", image: "/posters/food.jpg" },
  { id: "3", title: "The Weaver's Pride", village: "Tangail", district: "Tangail", category: "Dress", author: "A Village Weaver", excerpt: "Each thread holds a pattern older than the loom itself.", image: "/posters/dress.jpg" },
  { id: "4", title: "Songs Before Harvest", village: "Jhenaigati", district: "Sherpur", category: "Tradition", author: "A Farmer", excerpt: "We sang to the field before we asked it for rice.", image: "/posters/tradition.jpg" },
];
