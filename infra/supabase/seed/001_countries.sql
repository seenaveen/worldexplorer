insert into country (iso_a3, name, continent) values
('USA','United States','North America') on conflict do nothing,
('FRA','France','Europe') on conflict do nothing,
('BRA','Brazil','South America') on conflict do nothing,
('EGY','Egypt','Africa') on conflict do nothing,
('JPN','Japan','Asia') on conflict do nothing,
('AUS','Australia','Oceania') on conflict do nothing;
