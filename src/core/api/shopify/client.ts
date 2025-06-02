import { SHOPIFY_CONFIG, SHOPIFY_STOREFRONT_ENDPOINT } from './config';
import { getStorefrontToken } from './token';

export interface ShopifyProduct {
  id: string;
  title: string;
  description: string;
  handle: string;
  onlineStoreUrl: string;
  images: {
    edges: Array<{
      node: {
        url: string;
        altText: string;
      };
    }>;
  };
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
}

export interface ShopifyCollection {
  id: string;
  title: string;
  products: {
    edges: Array<{
      node: ShopifyProduct;
    }>;
  };
}

/**
 * Fetch supplements collection from Shopify
 */
export const fetchSupplementsCollection = async (): Promise<ShopifyProduct[]> => {
  try {
    // GraphQL query to fetch the supplements collection and its products
    const query = `
      query GetSupplementsCollection {
        collections(first: 1, query: "title:Supplements") {
          edges {
            node {
              id
              title
              products(first: 50) {
                edges {
                  node {
                    id
                    title
                    description
                    handle
                    onlineStoreUrl
                    images(first: 1) {
                      edges {
                        node {
                          url
                          altText
                        }
                      }
                    }
                    priceRange {
                      minVariantPrice {
                        amount
                        currencyCode
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    // Get the token securely
    const token = await getStorefrontToken();
    
    const response = await fetch(SHOPIFY_STOREFRONT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': token,
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    
    if (json.errors) {
      throw new Error(json.errors[0].message);
    }

    const collections = json.data?.collections?.edges || [];
    if (collections.length === 0) {
      console.log('No supplements collection found');
      return [];
    }

    const products = collections[0].node.products.edges.map((edge: any) => edge.node);
    return products;
  } catch (error) {
    console.error('Error fetching Shopify products:', error);
    throw error;
  }
};
